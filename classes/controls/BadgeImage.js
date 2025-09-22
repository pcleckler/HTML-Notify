"use strict";


class BadgeImage extends HTMLElement {

    static TagName = "badge-image";

    /** @type {SVGImageElement} */ #Image = null;
    /** @type {SVGTextElement}  */ #Text = null;

    constructor(className) {
        super();

        let textShadowId = Objects.GetUniqueId("badge-image-text-shadow");

        let element = null;

        this.append(
            element = HTML.FromHtml(`
                <svg
                    class="${className}"
                    width="32"
                    height="32"
                    viewbox="0 0 32 32">

                    <image
                        x="0"
                        y="0"
                        width="32"
                        height="32"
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
                        fill="white"
                        filter="url(#${textShadowId})"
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
        return this.#Image.getAttribute('href');
    }

    set Image(imageUrl) {
        this.#Image.setAttribute('href', imageUrl);
    }
}

window.customElements.define(BadgeImage.TagName, BadgeImage);