"use strict";

class BadgeImage extends HTMLElement {

    static TagName = "badge-image";

    /** @type {SVGImageElement} */ #Image = null;
    /** @type {SVGTextElement}  */ #Text = null;

    /**
     * @param {string} className The class-name to associate with the internal SVG element.
     * @param {int} maxWidth The maximum width of the image to be produced.
     * @param {string} badgeTextColor The color of any text on the badge.
     * @param {string} fontFamily The font-family of the text on the badge.
     */
    constructor(className = "", maxWidth = 32, badgeTextColor = "white", fontFamily = "") {
        super();

        let textShadowId = Objects.GetUniqueId("badge-image-text-shadow");

        let element = null;

        const classAttribute = className.length > 0 ? `class="${className}"` : "";

        const fillAttribute = `fill="${badgeTextColor}"`;

        const fontAttribute = `font-family="${fontFamily}"`;

        this.append(
            element = HTML.FromHtml(`
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    ${classAttribute}
                    width="${maxWidth}"
                    height="${maxWidth}"
                    viewbox="0 0 ${maxWidth} ${maxWidth}">

                    <image
                        x="0"
                        y="0"
                        width="${maxWidth}"
                        height="${maxWidth}"
                        />

                    <defs>
                        <filter
                            id="${textShadowId}"
                            x="-50%"
                            y="-50%"
                            width="200%"
                            height="200%">

                            <feDropShadow
                                dx="3"
                                dy="3"
                                stdDeviation="2"
                                flood-color="black"
                                flood-opacity="0.8"
                                />
                        </filter>
                    </defs>

                    <text
                        x="75%"
                        y="95%"
                        text-anchor="middle"
                        ${fillAttribute}
                        filter="url(#${textShadowId})"
                        ${fontAttribute}
                        ></text>
                </svg>
            `)[0]
        );

        this.#Image = element.getElementsByTagName("image")[0];
        this.#Text = element.getElementsByTagName("text")[0];
    }

    get Text() {
        return this.#Text.textContent;
    }

    set Text(text) {
        this.#Text.textContent = text;
    }

    get Image() {
        return this.#Image.getAttribute("href");
    }

    set Image(imageUrl) {
        this.#Image.setAttribute("href", imageUrl);
    }
}

window.customElements.define(BadgeImage.TagName, BadgeImage);