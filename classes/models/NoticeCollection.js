"use strict";

class NoticeCollection {

    #Collection = {};

    get Collection() {
        return this.#Collection;
    }

    AddNotice(noticeId, noticeValue) {
        this.#Collection[noticeId] = noticeValue;
    }

    RemoveNotice(noticeId) {

        if (!this.HasNotice(noticeId)) {
            throw "NoticeId not found in collection.";
        }

        delete this.#Collection[noticeId];
    }

    HasNotice(noticeId) {
        return noticeId in this.#Collection;
    }

    GetNotice(noticeId) {

        if (!this.HasNotice(noticeId)) {
            throw "NoticeId not found in collection.";
        }

        return this.#Collection[noticeId];
    }

    ConvertToObj() {

        let obj = {};

        for (const key in this.#Collection) {
            obj[key] = this.#Collection[key].ConvertToObj();
        }

        return obj;
    }

    static CanConvert(obj) {

        for (const key in obj) {

            if (!Notice.CanConvert(obj[key])) {
                return false;
            }
        }

        return true;
    }

    static ConvertFromObj(obj) {

        if (!NoticeCollection.CanConvert(obj)) {
            throw "Invalid NoticeCollection JSON.";
        }

        let temp = new NoticeCollection();

        for (const key in obj) {
            temp.AddNotice(key, Notice.ConvertFromObj(obj[key]));
        }

        return temp;
    }
}