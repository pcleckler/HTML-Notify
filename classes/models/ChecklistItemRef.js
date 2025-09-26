"use strict";

class ChecklistItemRef {

    static ObjKeys = {
        NoticeId: "NoticeId",
        ChecklistItem: "ChecklistItem",
    };

    /** @type {string} */
    NoticeId = "";

    /** @type {ChecklistItem} */
    ChecklistItem = null;

    ConvertToObj() {

        let obj = {};

        obj[ChecklistItemRef.ObjKeys.NoticeId] = this.NoticeId;
        obj[ChecklistItemRef.ObjKeys.ChecklistItem] = this.ChecklistItem?.ConvertToObj();

        return obj;
    }

    static CanConvert(obj) {
        return ChecklistItemRef.ObjKeys.NoticeId in obj &&
            ChecklistItemRef.ObjKeys.ChecklistItem in obj &&
            ChecklistItem.CanConvert(obj[ChecklistItemRef.ObjKeys.ChecklistItem]);
    }

    static ConvertFromObj(obj) {

        if (!ChecklistItemRef.CanConvert(obj)) {
            throw "Invalid ChecklistItemRef JSON.";
        }

        let temp = new ChecklistItemRef();

        temp.NoticeId = Objects.PropertyValueWithDefault(obj, ChecklistItemRef.ObjKeys.NoticeId, temp.NoticeId);
        
        temp.ChecklistItem = ChecklistItem.ConvertFromObj(obj[ChecklistItemRef.ObjKeys.ChecklistItem]);

        return temp;
    }
}