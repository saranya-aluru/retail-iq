
import io

import pandas as pd
from fastapi import APIRouter, UploadFile, File, HTTPException

from app import state
from app.services.preprocessing import (
    clean_retail_data,
    create_baskets,
    create_transaction_matrix,
)
from app.services.persistence import PersistenceUnavailable, save_dataset

router = APIRouter(
    prefix="/api",
    tags=["Dataset Upload"]
)


@router.post("/upload")
async def upload_dataset(file: UploadFile = File(...)):

    if not file.filename.lower().endswith(".csv"):
        raise HTTPException(
            status_code=400,
            detail="Invalid file format. Please upload a CSV file."
        )

    try:
        contents = await file.read()

        if not contents:
            raise HTTPException(
                status_code=400,
                detail="The uploaded file is empty."
            )

        # Try supported CSV encodings
        df = None
        encoding_used = None

        for encoding in ["utf-8-sig", "cp1252", "latin1"]:
            try:
                df = pd.read_csv(
                    io.BytesIO(contents),
                    encoding=encoding
                )
                encoding_used = encoding
                break
            except UnicodeDecodeError:
                continue

        if df is None:
            raise HTTPException(
                status_code=400,
                detail="Unable to decode CSV. Please check its encoding."
            )

        if df.empty:
            raise HTTPException(
                status_code=400,
                detail="The CSV file contains no records."
            )

        # Clean and preprocess data
        cleaned_df, report = clean_retail_data(df)

        if cleaned_df.empty:
            raise HTTPException(
                status_code=400,
                detail="No valid retail transactions found in the uploaded file."
            )

        baskets = create_baskets(cleaned_df)
        transaction_matrix = create_transaction_matrix(baskets)

        # Persist first; a failed commit must not replace the active dataset.
        dataset_id = save_dataset(file.filename, report, baskets)

        # Store uploaded dataset
        with state.state_lock:
            state.active_dataset_id = dataset_id
            state.dataset = df
            state.cleaned_dataset = cleaned_df
            state.transaction_baskets = baskets
            state.transaction_matrix = transaction_matrix
            state.cleaning_report = report
            state.clear_analysis()

        return {
            "status": "success",
            "message": "Dataset uploaded and processed successfully.",
            "filename": file.filename,
            "encoding": encoding_used,
            "cleaning_report": report,
            "transaction_matrix_shape": list(
                transaction_matrix.shape
            )
        }

    except HTTPException:
        raise

    except PersistenceUnavailable:
        raise HTTPException(
            status_code=503,
            detail="Dataset persistence is unavailable. Check PostgreSQL configuration and connectivity.",
        )

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=f"Dataset validation failed: {str(error)}"
        )

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Dataset processing failed: {str(error)}"
        )

    finally:
        await file.close()
