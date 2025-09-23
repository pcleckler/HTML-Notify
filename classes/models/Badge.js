"use strict";

class Badge {

    static ObjKeys = {
        Id: "Id",
        ImageUrl: "ImageUrl",
        IsRemoved: "IsRemoved",
        LinkUrl: "LinkUrl",
        Text: "Text",
        Tooltip: "Tooltip",
        IsRounded: "IsRounded",
    }

    /** @type {string}  */ Id = "";
    /** @type {Field}   */ ImageUrl = null;
    /** @type {boolean} */ IsRemoved = false;
    /** @type {Field}   */ LinkUrl = null;
    /** @type {Field}   */ Text = null;
    /** @type {Field}   */ Tooltip = null;
    /** @type {boolean} */ IsRounded = false;

    constructor() {
        this.ImageUrl = new Field(Badge.ObjKeys.ImageUrl);
        this.LinkUrl = new Field(Badge.ObjKeys.LinkUrl);
        this.Text = new Field(Badge.ObjKeys.Text);
        this.Tooltip = new Field(Badge.ObjKeys.Tooltip);
    }

    get IsModified() {
        return this.ImageUrl.IsModified || this.LinkUrl.IsModified || this.Text.IsModified || this.Tooltip.IsModified;
    }

    ConvertToObj() {

        let obj = {};

        obj[Badge.ObjKeys.Id] = this.Id;
        obj[Badge.ObjKeys.ImageUrl] = this.ImageUrl.ConvertToObj();
        obj[Badge.ObjKeys.IsRemoved] = this.IsRemoved;
        obj[Badge.ObjKeys.LinkUrl] = this.LinkUrl.ConvertToObj();
        obj[Badge.ObjKeys.Text] = this.Text.ConvertToObj();
        obj[Badge.ObjKeys.Tooltip] = this.Tooltip.ConvertToObj();
        obj[Badge.ObjKeys.IsRounded] = this.IsRounded;

        return obj;
    }

    static CanConvert(obj) {
        return Badge.ObjKeys.Id in obj &&
            Badge.ObjKeys.ImageUrl in obj && Field.CanConvert(obj[Badge.ObjKeys.ImageUrl]) &&
            (!(Badge.ObjKeys.LinkUrl in obj) || Field.CanConvert(obj[Badge.ObjKeys.LinkUrl])) &&
            (!(Badge.ObjKeys.Text in obj) || Field.CanConvert(obj[Badge.ObjKeys.Text])) &&
            (!(Badge.ObjKeys.Tooltip in obj) || Field.CanConvert(obj[Badge.ObjKeys.Tooltip]));
    }

    static ConvertFromObj(obj) {

        if (!Badge.CanConvert(obj)) {
            throw "Invalid Badge JSON.";
        }

        let temp = new Badge();

        temp.Id = Objects.PropertyValueWithDefault(obj, Badge.ObjKeys.Id, temp.Id);

        if (Badge.ObjKeys.ImageUrl in obj) {
            temp.ImageUrl = Field.ConvertFromObj(obj[Badge.ObjKeys.ImageUrl]);
        }

        if (Badge.ObjKeys.LinkUrl in obj) {
            temp.LinkUrl = Field.ConvertFromObj(obj[Badge.ObjKeys.LinkUrl]);
        }

        if (Badge.ObjKeys.Text in obj) {
            temp.Text = Field.ConvertFromObj(obj[Badge.ObjKeys.Text]);
        }

        if (Badge.ObjKeys.Tooltip in obj) {
            temp.Tooltip = Field.ConvertFromObj(obj[Badge.ObjKeys.Tooltip]);
        }

        if (Badge.ObjKeys.IsRemoved in obj) {
            temp.IsRemoved = obj[Badge.ObjKeys.IsRemoved];
        }

        if (Badge.ObjKeys.IsRounded in obj) {
            temp.IsRounded = obj[Badge.ObjKeys.IsRounded];
        }

        return temp;
    }
}