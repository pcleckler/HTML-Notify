"use strict";

class FieldControl extends HTMLElement {

    static TagName = "field-control";

    #FieldName = null;
    #FieldValue = null;
    #FieldOriginalValue = null;

    FieldName = "";

    /** @param {Field} field */
    constructor(field) {
        super();

        this.id = FieldControl.GenerateElementId(field.Name);

        this.append(
            this.#FieldName = HTML.Create({
                tag: "field-name",
            }),
            this.#FieldValue = HTML.Create({
                tag: "field-value",
            }),
            this.#FieldOriginalValue = HTML.Create({
                tag: "field-original-value",
            })
        );

        this.Update(field);
    }

    /** @param {Field} field */
    Update(field) {

        this.FieldName = field.Name;

        let fieldValue = field.Value;
        let fieldOriginalValue = field.OriginalValue;

        if (field.Type.toLowerCase() === BuiltInFieldTypeIds.Date) {
            fieldValue = App.FormatDateFull(field.Value);
            fieldOriginalValue = App.FormatDateFull(field.OriginalValue);
        }

        this.#FieldName.innerText = field.Name;
        this.#FieldValue.innerText = fieldValue;
        this.#FieldOriginalValue.innerText = fieldOriginalValue;
    }

    static GenerateElementId(fieldName) {
        return `FieldControl-${fieldName}`;
    }
}

window.customElements.define(FieldControl.TagName, FieldControl);