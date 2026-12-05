
import pandas as pd


def generate_basket_recommendations(
    selected_products,
    rules,
    top_n=5
):
    """
    Recommend products based on selected basket items
    and previously generated association rules.
    """

    if rules.empty or not selected_products:
        return []

    selected_products = {
        str(product).strip().upper()
        for product in selected_products
    }

    recommendations = {}

    for _, rule in rules.iterrows():

        antecedents = {
            str(product).strip().upper()
            for product in rule["antecedents"]
        }

        consequents = {
            str(product).strip().upper()
            for product in rule["consequents"]
        }

        # Rule applies when all antecedent products are selected
        if antecedents.issubset(selected_products):

            # Do not recommend products already in the basket
            new_products = consequents - selected_products

            for product in new_products:

                if product not in recommendations:
                    recommendations[product] = {
                        "product": product,
                        "confidence": float(rule["confidence"]),
                        "support": float(rule["support"]),
                        "lift": float(rule["lift"])
                    }

                else:
                    # Retain the strongest lift for each product
                    if rule["lift"] > recommendations[product]["lift"]:
                        recommendations[product] = {
                            "product": product,
                            "confidence": float(rule["confidence"]),
                            "support": float(rule["support"]),
                            "lift": float(rule["lift"])
                        }

    ranked = sorted(
        recommendations.values(),
        key=lambda item: (
            item["lift"],
            item["confidence"],
            item["support"]
        ),
        reverse=True
    )

    return ranked[:top_n]


def discover_product_bundles(
    frequent_itemsets,
    min_products=2,
    top_n=10
):
    """
    Discover product combinations suitable for bundles.
    """

    if frequent_itemsets.empty:
        return []

    bundles = []

    for _, itemset in frequent_itemsets.iterrows():

        products = sorted(
            str(product)
            for product in itemset["itemsets"]
        )

        if len(products) >= min_products:

            bundles.append({
                "products": products,
                "support": float(itemset["support"]),
                "product_count": len(products)
            })

    bundles.sort(
        key=lambda item: item["support"],
        reverse=True
    )

    return bundles[:top_n]
