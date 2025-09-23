"use strict";

class NoticeRef {

    static ObjKeys = {
        NoticeId: "NoticeId",
    }

    NoticeId = "";

    ConvertToObj() {

        let obj = {};

        obj[NoticeRef.ObjKeys.NoticeId] = this.NoticeId;

        return obj;
    }

    static CanConvert(obj) {
        return NoticeRef.ObjKeys.NoticeId in obj
    }

    static ConvertFromObj(obj) {

        if (!NoticeRef.CanConvert(obj)) {
            throw "Invalid NoticeRef JSON.";
        }

        let noticeRef = new NoticeRef();

        noticeRef.NoticeId = Objects.PropertyValueWithDefault(obj, NoticeRef.ObjKeys.NoticeId, noticeRef.NoticeId);

        return noticeRef;
    }
}