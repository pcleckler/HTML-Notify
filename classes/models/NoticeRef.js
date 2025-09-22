"use strict";

class NoticeRef {

    static ObjKes = {
        NoticeId: "NoticeId",
    }

    NoticeId = "";

    ConvertToObj() {

        let obj = {};

        obj[NoticeRef.ObjKes.NoticeId] = this.NoticeId;

        return obj;
    }

    static CanConvert(obj) {
        return NoticeRef.ObjKes.NoticeId in obj
    }

    static ConvertFromObj(obj) {

        if (!NoticeRef.CanConvert(obj)) {
            throw "Invalid NoticeRef JSON.";
        }

        let noticeRef = new NoticeRef();

        noticeRef.NoticeId = Objects.PropertyValueWithDefault(obj, NoticeRef.ObjKes.NoticeId, noticeRef.NoticeId);

        return noticeRef;
    }
}