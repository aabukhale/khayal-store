{
  "name": "Product",
  "type": "object",
  "properties": {
    "name": {
      "type": "string",
      "description": "\u0627\u0633\u0645 \u0627\u0644\u0645\u0646\u062a\u062c"
    },
    "name_en": {
      "type": "string",
      "description": "\u0627\u0633\u0645 \u0627\u0644\u0645\u0646\u062a\u062c \u0628\u0627\u0644\u0625\u0646\u062c\u0644\u064a\u0632\u064a\u0629"
    },
    "description": {
      "type": "string",
      "description": "\u0648\u0635\u0641 \u0627\u0644\u0645\u0646\u062a\u062c"
    },
    "price": {
      "type": "number",
      "description": "\u0627\u0644\u0633\u0639\u0631 \u0628\u0627\u0644\u0634\u064a\u0643\u0644"
    },
    "stock_quantity": {
      "type": "number",
      "description": "\u0627\u0644\u0643\u0645\u064a\u0629 \u0627\u0644\u0645\u062a\u0648\u0641\u0631\u0629 \u0641\u064a \u0627\u0644\u0645\u062e\u0632\u0648\u0646"
    },
    "low_stock_threshold": {
      "type": "number",
      "default": 5,
      "description": "\u062d\u062f \u0627\u0644\u062a\u0646\u0628\u064a\u0647 \u0639\u0646\u062f \u0642\u0631\u0628 \u0646\u0641\u0627\u062f \u0627\u0644\u0645\u062e\u0632\u0648\u0646"
    },
    "images": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "description": "\u0631\u0648\u0627\u0628\u0637 \u0635\u0648\u0631 \u0627\u0644\u0645\u0646\u062a\u062c"
    },
    "category": {
      "type": "string",
      "enum": [
        "\u0639\u0646\u0627\u064a\u0629 \u0628\u0627\u0644\u0628\u0634\u0631\u0629",
        "\u0645\u0643\u064a\u0627\u062c",
        "\u0639\u0646\u0627\u064a\u0629 \u0628\u0627\u0644\u0634\u0639\u0631",
        "\u0639\u0637\u0648\u0631",
        "\u0623\u062f\u0648\u0627\u062a \u062a\u062c\u0645\u064a\u0644",
        "\u0623\u062e\u0631\u0649"
      ],
      "description": "\u062a\u0635\u0646\u064a\u0641 \u0627\u0644\u0645\u0646\u062a\u062c"
    },
    "is_active": {
      "type": "boolean",
      "default": true,
      "description": "\u0647\u0644 \u0627\u0644\u0645\u0646\u062a\u062c \u0645\u0641\u0639\u0644"
    },
    "rating_average": {
      "type": "number",
      "default": 0,
      "description": "\u0645\u062a\u0648\u0633\u0637 \u0627\u0644\u062a\u0642\u064a\u064a\u0645\u0627\u062a"
    },
    "rating_count": {
      "type": "number",
      "default": 0,
      "description": "\u0639\u062f\u062f \u0627\u0644\u062a\u0642\u064a\u064a\u0645\u0627\u062a"
    },
    "order_index": {
      "type": "number",
      "default": 0,
      "description": "\u062a\u0631\u062a\u064a\u0628 \u0627\u0644\u0645\u0646\u062a\u062c \u0641\u064a \u0627\u0644\u0639\u0631\u0636"
    }
  },
  "required": [
    "name",
    "price",
    "stock_quantity"
  ]
}