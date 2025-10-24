"use strict";

class Notice {

    static ObjKeys = {
        Title: "Title",
        Description: "Description",
        Generated: "Generated",
        LinkUrl: "LinkUrl",
        Id: "Id",
        GroupId: "GroupId",
        Fields: "Fields",
        IsRead: "IsRead",
        Badges: "Badges",
        StackId: "StackId",
        ChecklistItems: "ChecklistItems",
    }

    /** @type {Field}   */ Title = null;
    /** @type {Field}   */ Description = null;
    /** @type {Field}   */ Generated = null;
    /** @type {Field}   */ LinkUrl = null;
    /** @type {string}  */ Id = "";
    /** @type {string}  */ GroupId = "";
    /** @type {string}  */ StackId = "";
    /** @type {Field[]} */ Fields = [];
    /** @type {boolean} */ IsRead = false;
    /** @type {Badge[]} */ Badges = [];

    /** @type {ChecklistItem[]} */ ChecklistItems = [];

    AcceptChanges() {
        this.Title.AcceptChanges();
        this.Generated.AcceptChanges();
        this.Description.AcceptChanges();
        this.LinkUrl.AcceptChanges();

        this.Fields.forEach(f => f.AcceptChanges());

        /** @type {Badge[]} */ let newBadgeList = [];

        this.Badges.forEach(b => {

            if (!b.IsRemoved) {
                b.ImageUrl.AcceptChanges();
                b.LinkUrl.AcceptChanges();
                b.Text.AcceptChanges();
                b.Tooltip.AcceptChanges();

                newBadgeList.push(b);
            }
        });

        this.Badges = newBadgeList;
    }

    ConvertToObj() {

        let obj = {};

        obj[Notice.ObjKeys.Title] = this.Title.ConvertToObj();
        obj[Notice.ObjKeys.Description] = this.Description.ConvertToObj();
        obj[Notice.ObjKeys.Generated] = this.Generated.ConvertToObj();
        obj[Notice.ObjKeys.LinkUrl] = this.LinkUrl.ConvertToObj();
        obj[Notice.ObjKeys.Id] = this.Id;
        obj[Notice.ObjKeys.GroupId] = this.GroupId;
        obj[Notice.ObjKeys.StackId] = this.StackId;

        obj[Notice.ObjKeys.Fields] = this.Fields.map(f => f.ConvertToObj());

        obj[Notice.ObjKeys.Badges] = this.Badges.map(b => b.ConvertToObj());

        obj[Notice.ObjKeys.ChecklistItems] = this.ChecklistItems.map(item => item.ConvertToObj());

        return obj;
    }

    static CanConvert(obj) {
        return Notice.ObjKeys.Id in obj &&
            Notice.ObjKeys.Title in obj && Field.CanConvert(obj[Notice.ObjKeys.Title]) &&
            Notice.ObjKeys.Generated in obj && Field.CanConvert(obj[Notice.ObjKeys.Generated]) &&
            (!(Notice.ObjKeys.Description in obj) || Field.CanConvert(obj[Notice.ObjKeys.Description])) &&
            (!(Notice.ObjKeys.LinkUrl in obj) || Field.CanConvert(obj[Notice.ObjKeys.LinkUrl])) &&
            (!(Notice.ObjKeys.Fields in obj) || (
                Array.isArray(obj[Notice.ObjKeys.Fields]) &&
                obj[Notice.ObjKeys.Fields].reduce((acc, f) => acc && Field.CanConvert(f), true)
            )) &&
            (!(Notice.ObjKeys.Badges in obj) || (
                Array.isArray(obj[Notice.ObjKeys.Badges]) &&
                obj[Notice.ObjKeys.Badges].reduce((acc, b) => acc && Badge.CanConvert(b), true)
            )) &&
            (!(Notice.ObjKeys.ChecklistItems in obj) || (
                Array.isArray(obj[Notice.ObjKeys.ChecklistItems]) &&
                obj[Notice.ObjKeys.ChecklistItems].reduce((acc, item) => acc && ChecklistItem.CanConvert(item), true)
            ))
    }

    static ConvertFromObj(obj) {

        if (!Notice.CanConvert(obj)) {
            throw "Invalid Notice JSON.";
        }

        let notice = new Notice();

        notice.Id = Objects.PropertyValueWithDefault(obj, Notice.ObjKeys.Id, notice.Id);

        notice.GroupId = Objects.PropertyValueWithDefault(obj, Notice.ObjKeys.GroupId, notice.GroupId);

        notice.StackId = Objects.PropertyValueWithDefault(obj, Notice.ObjKeys.StackId, notice.StackId);

        notice.Title = Field.ConvertFromObj(obj[Notice.ObjKeys.Title]);
        notice.Generated = Field.ConvertFromObj(obj[Notice.ObjKeys.Generated]);

        if (Notice.ObjKeys.Description in obj) {
            notice.Description = Field.ConvertFromObj(obj[Notice.ObjKeys.Description]);
        }

        if (Notice.ObjKeys.LinkUrl in obj) {
            notice.LinkUrl = Field.ConvertFromObj(obj[Notice.ObjKeys.LinkUrl]);
        }

        notice.Fields = Objects.PropertyValueWithDefault(obj, Notice.ObjKeys.Fields, [])
            .map(f => Field.ConvertFromObj(f));

        notice.Badges = Objects.PropertyValueWithDefault(obj, Notice.ObjKeys.Badges, [])
            .map(b => Badge.ConvertFromObj(b));

        notice.ChecklistItems = Objects.PropertyValueWithDefault(obj, Notice.ObjKeys.ChecklistItems, [])
            .map(item => ChecklistItem.ConvertFromObj(item));

        notice.IsRead = Objects.PropertyValueWithDefault(obj, Notice.ObjKeys.IsRead, notice.IsRead);

        return notice;
    }
}