{
  "name": "AdminActivity",
  "type": "object",
  "properties": {
    "admin_email": {
      "type": "string",
      "description": "\u0628\u0631\u064a\u062f \u0627\u0644\u0623\u062f\u0645\u0646"
    },
    "admin_name": {
      "type": "string",
      "description": "\u0627\u0633\u0645 \u0627\u0644\u0623\u062f\u0645\u0646"
    },
    "action_type": {
      "type": "string",
      "enum": [
        "\u0625\u0636\u0627\u0641\u0629 \u0645\u0646\u062a\u062c",
        "\u062a\u0639\u062f\u064a\u0644 \u0645\u0646\u062a\u062c",
        "\u062d\u0630\u0641 \u0645\u0646\u062a\u062c",
        "\u062a\u0639\u062f\u064a\u0644 \u062d\u0627\u0644\u0629 \u0637\u0644\u0628",
        "\u0625\u0644\u063a\u0627\u0621 \u0637\u0644\u0628"
      ],
      "description": "\u0646\u0648\u0639 \u0627\u0644\u0646\u0634\u0627\u0637"
    },
    "entity_type": {
      "type": "string",
      "enum": [
        "\u0645\u0646\u062a\u062c",
        "\u0637\u0644\u0628"
      ],
      "description": "\u0646\u0648\u0639 \u0627\u0644\u0639\u0646\u0635\u0631"
    },
    "entity_name": {
      "type": "string",
      "description": "\u0627\u0633\u0645 \u0627\u0644\u0639\u0646\u0635\u0631 \u0627\u0644\u0645\u062a\u0623\u062b\u0631"
    },
    "details": {
      "type": "string",
      "description": "\u062a\u0641\u0627\u0635\u064a\u0644 \u0625\u0636\u0627\u0641\u064a\u0629"
    }
  },
  "required": [
    "admin_email",
    "action_type",
    "entity_type"
  ]
}