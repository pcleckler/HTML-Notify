"use strict";


class Field {

    static ObjKeys = {
        Name: "Name",
        Value: "Value",
        OriginalValue: "OriginalValue",
        Type: "Type",
    }

    Name = "";
    Value = "";
    OriginalValue = "";
    Type = "";

    get IsModified() {
        return this.Value.toLocaleString() !== this.OriginalValue.toLocaleString();
    }

    ConvertToObj() {

        let obj = {};

        obj[Field.ObjKeys.Name] = this.Name;
        obj[Field.ObjKeys.Value] = this.Value;
        obj[Field.ObjKeys.OriginalValue] = this.OriginalValue;
        obj[Field.ObjKeys.Type] = this.Type;

        return obj;
    }

    static CanConvert(obj) {
        return Field.ObjKeys.Name in obj &&
            Field.ObjKeys.Value in obj &&
            Field.ObjKeys.OriginalValue in obj &&
            Field.ObjKeys.Type in obj
    }

    static #ConvertToDate(dateText) {
        try {
            return new Date(dateText);
        } catch {
            return null;
        }
    }

    static ConvertFromObj(obj) {

        if (!Field.CanConvert(obj)) {
            throw "Invalid Field JSON."
        }

        let field = new Field();

        field.Name = Objects.PropertyValueWithDefault(obj, Field.ObjKeys.Name, field.Name);
        field.Value = Objects.PropertyValueWithDefault(obj, Field.ObjKeys.Value, field.Value);
        field.OriginalValue = Objects.PropertyValueWithDefault(obj, Field.ObjKeys.OriginalValue, field.OriginalValue);
        field.Type = Objects.PropertyValueWithDefault(obj, Field.ObjKeys.Type, field.Type);

        // Convert data type of Date values
        if (field.Type === BuiltInFieldTypeIds.Date) {
            field.Value = Field.#ConvertToDate(field.Value);
            field.OriginalValue = Field.#ConvertToDate(field.OriginalValue);
        }

        return field;
    }
}