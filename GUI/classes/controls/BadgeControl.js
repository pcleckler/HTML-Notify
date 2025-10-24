"use strict";

class BadgeControl extends HTMLElement {

    static TagName = "badge-control";

    /** @type {string}     */ BadgeId = "";
    /** @type {string}     */ BadgeLinkUrl = "";
    /** @type {BadgeImage} */ CurrentBadge= null;
    /** @type {BadgeImage} */ OriginalBadge= null;

    /** @param {Badge} badge */
    constructor(badge) {
        super();

        this.id = BadgeControl.GenerateElementId(badge.Id);

        this.append(
            this.CurrentBadge = new BadgeImage(badge.IsRounded ? "rounded" : ""),
            this.OriginalBadge = new BadgeImage(badge.IsRounded ? "rounded ghosted" : "ghosted"),
        );

        this.addEventListener("click", event => {
            if (this.BadgeLinkUrl.length > 0) {
                window.open(this.BadgeLinkUrl);
            }
        });

        this.Update(badge);
    }

    static GenerateElementId(badgeId) {
        return `Badge-${badgeId}`;
    }

    /** @param {Badge} badge */
    Update(badge) {

        this.BadgeId = badge.Id;
        this.BadgeLinkUrl = badge.LinkUrl.Value;

        this.CurrentBadge.Image = badge.ImageUrl.Value;
        this.CurrentBadge.Text = badge.Text.Value;
        this.CurrentBadge.setAttribute("title", `${badge.Tooltip.Value}\n${badge.LinkUrl.Value}`);

        this.OriginalBadge.Image = badge.ImageUrl.OriginalValue;
        this.OriginalBadge.Text = badge.Text.OriginalValue;
        this.OriginalBadge.setAttribute("title", `${badge.Tooltip.OriginalValue}\n${badge.LinkUrl.OriginalValue}`);

        if (badge.IsRemoved) {

            this.CurrentBadge.setAttribute("class", badge.IsRounded ? "rounded ghosted" : "ghosted");

            // TODO: Temporary bug fix for removed badges not being dimmed.
            HTML.SetStyle(this.CurrentBadge, {opacity: "20%"});

        } else {

            if (badge.IsRounded) {
                this.CurrentBadge.setAttribute("class", "rounded");
            } else {
                this.CurrentBadge.removeAttribute("class");
            }
        }

        if (badge.IsModified && this.OriginalBadge.Image.length > 0) {
            HTML.SetStyle(this.OriginalBadge, {display: ""});
        } else {
            HTML.SetStyle(this.OriginalBadge, {display: "none"});
        }

        if (this.BadgeLinkUrl.length > 0) {
            HTML.SetStyle(this, {cursor: "pointer"});
        } else {
            HTML.SetStyle(this, {cursor: "default"});
        }
    }
}

window.customElements.define(BadgeControl.TagName, BadgeControl);