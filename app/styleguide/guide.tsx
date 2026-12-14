"use client";

import { useState, type ComponentProps } from "react";
import { colors } from "@/lib/theme";
import {
  Bee,
  Door,
  HighSt,
  HoneyDipper,
  Pie,
  Slice,
} from "@/components/doodles";
import {
  Eyebrow,
  HoneyDrip,
  Input,
  MenuRow,
  PhotoTile,
  Pill,
  PillLink,
  PriceTag,
  Select,
  StatusPill,
  Stepper,
  StickerCard,
  Textarea,
} from "@/components/ui";

const faces = ["Bagel Fat One", "Shrikhand", "Bowlby One"];
type Example = ComponentProps<typeof MenuRow>["item"];

function SampleRow({ item }: { item: Example }) {
  const [count, setCount] = useState(0);
  return (
    <MenuRow
      item={item}
      action={
        count ? (
          <Stepper label={item.name} value={count} onChange={setCount} />
        ) : (
          <Pill onClick={() => setCount(1)} aria-label={`Add ${item.name}`}>
            Add
          </Pill>
        )
      }
    />
  );
}

function Artwork() {
  return (
    <div className="artwork" aria-hidden="true">
      <svg viewBox="0 0 340 340" fill="currentColor">
        <path d="M167 3L191 46L233 14L239 63L293 50L278 99L329 112L296 151L339 182L291 203L316 250L264 251L269 305L222 283L204 334L168 296L132 334L117 284L68 307L74 253L21 252L47 205L1 183L43 152L10 113L61 101L45 52L98 63L104 13L146 47Z" />
      </svg>
      <Slice />
      <Bee />
    </div>
  );
}

export function Guide({ items }: { items: Example[] }) {
  const [face, setFace] = useState(faces[0]);
  const [quantity, setQuantity] = useState(1);
  const [invalid, setInvalid] = useState(false);
  return (
    <div className="guide" data-face={face}>
      <section data-hero className="guide-hero wrap">
        <div>
          <Eyebrow>Styleguide · Display type</Eyebrow>
          <h1>
            Hot honey.
            <br />
            <span>High Street.</span>
          </h1>
          <p>Choose a display font. Body text stays in Satoshi.</p>
          <fieldset>
            <legend className="sr-only">Display font</legend>
            <div className="faces">
              {faces.map((name) => (
                <label key={name} translate="no">
                  <input
                    type="radio"
                    name="font"
                    value={name}
                    checked={face === name}
                    onChange={() => setFace(name)}
                  />
                  {name}
                </label>
              ))}
            </div>
          </fieldset>
        </div>
        <Artwork />
      </section>
      <section className="swatches wrap" aria-label="Palette">
        {Object.entries(colors).map(([name, value]) => (
          <div key={name}>
            <div style={{ background: value }} />
            <strong>{name}</strong>
            <span>{value}</span>
          </div>
        ))}
      </section>
      <div className="red-band on-red">
        <HoneyDrip />
        <section className="wrap samples">
          <div>
            <Eyebrow>Actions & status</Eyebrow>
            <h2>At the counter</h2>
            <p>
              Try the controls here without placing an order. The badges show
              example states.
            </p>
            <div className="cluster">
              <PillLink variant="secondary" href="/find-us">
                Find us
              </PillLink>
              <Pill variant="ink" onClick={() => setQuantity(1)}>
                Reset quantity
              </Pill>
            </div>
            <div className="cluster">
              <StatusPill status="open">Open</StatusPill>
              <StatusPill status="closed">Closed</StatusPill>
            </div>
          </div>
          {items[0] && (
            <StickerCard>
              <Eyebrow>Sticker card</Eyebrow>
              <h3>{items[0].name}</h3>
              <p>{items[0].description}</p>
              <div className="cluster">
                <Stepper
                  label="quantity"
                  min={1}
                  max={20}
                  value={quantity}
                  onChange={setQuantity}
                />
                {items[0].price !== null && (
                  <PriceTag
                    price={items[0].price}
                    priceFrom={items[0].priceFrom}
                  />
                )}
              </div>
            </StickerCard>
          )}
        </section>
      </div>
      <section className="wrap samples">
        <div>
          <Eyebrow>Menu rows</Eyebrow>
          <h2>Order samples</h2>
          {items.map((item) => (
            <SampleRow item={item} key={item.name} />
          ))}
        </div>
        <div className="fields">
          <Eyebrow>Form fields</Eyebrow>
          <Input
            type="email"
            name="email"
            autoComplete="email"
            label="Email address"
            placeholder="you@example.com…"
            spellCheck={false}
            onBlur={(event) => setInvalid(!event.target.validity.valid)}
            onChange={(event) => {
              if (invalid) setInvalid(!event.target.validity.valid);
            }}
            error={
              invalid
                ? "Enter an email address like you@example.com."
                : undefined
            }
          />
          <Select label="Menu item" name="item" autoComplete="off">
            {items.map((item) => (
              <option key={item.name}>{item.name}</option>
            ))}
          </Select>
          <Textarea label="Notes" name="notes" autoComplete="off" rows={3} />
        </div>
      </section>
      <section className="wrap samples artwork-samples">
        <div>
          <Eyebrow>Line art</Eyebrow>
          <h2>Doodles</h2>
          <div className="drawings">
            <HoneyDipper />
            <Bee />
            <Pie />
            <Slice />
            <HighSt />
            <Door />
          </div>
        </div>
        <div>
          <Eyebrow>Photo tile · Illustration sample</Eyebrow>
          <PhotoTile>
            <HighSt />
          </PhotoTile>
        </div>
      </section>
    </div>
  );
}
