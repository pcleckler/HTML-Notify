"use strict";

class ChecklistItem {

    static ObjKeys = {
        Checked: "Checked",
        Name: "Name",
    };

    Checked = false;
    Name = "";

    ConvertToObj() {

        let obj = {};

        obj[ChecklistItem.ObjKeys.Checked] = this.Checked;
        obj[ChecklistItem.ObjKeys.Name] = this.Name;

        return obj;
    }

    static CanConvert(obj) {
        return ChecklistItem.ObjKeys.Checked in obj &&
            ChecklistItem.ObjKeys.Name in obj;
    }

    static ConvertFromObj(obj) {

        if (!ChecklistItem.CanConvert(obj)) {
            throw "Invalid ChecklistItem JSON.";
        }

        let temp = new ChecklistItem();

        temp.Checked = Objects.PropertyValueWithDefault(obj, ChecklistItem.ObjKeys.Checked, temp.Checked);
        temp.Name = Objects.PropertyValueWithDefault(obj, ChecklistItem.ObjKeys.Name, temp.Name);

        return temp;
    }
}