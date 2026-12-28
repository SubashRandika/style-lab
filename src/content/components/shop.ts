import { greenJacket, greyJacket, rustJacket } from '../pictures'
import type { Component } from './schema'

export const shop: Component[] = [
  {
    id: 'product-card',
    title: 'Product card',
    category: 'shop',
    summary: 'A picture with a label, a name, a price and a button.',
    keywords: 'item tile shop buy price ecommerce',
    start: '.card',
    html: `<article class="card">
  <div class="frame">
    <img class="photo" src="${greenJacket}" alt="A green field jacket">
    <span class="label">New</span>
  </div>
  <div class="body">
    <h2 class="name">Field jacket</h2>
    <p class="about">Waxed cotton with four pockets.</p>
    <div class="row">
      <p class="price">€240</p>
      <button class="buy" type="button">Add to bag</button>
    </div>
  </div>
</article>`,
    css: `.card {
  max-width: 300px;
  overflow: hidden;
  background-color: #ffffff;
  border-radius: 14px;
  box-shadow: 0 1px 2px rgb(28 36 48 / 0.12), 0 10px 28px rgb(28 36 48 / 0.1);
}

.frame {
  position: relative;
}

.photo {
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
}

.label {
  position: absolute;
  top: 12px;
  left: 12px;
  padding: 3px 10px;
  border-radius: 12px;
  background-color: #1c2430;
  color: #ffffff;
  font-size: 13px;
  font-weight: 600;
}

.body {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 16px 18px 18px;
}

.name {
  margin: 0;
  font-size: 18px;
  line-height: 1.3;
}

.about {
  margin: 0;
  color: #55606f;
  font-size: 15px;
}

.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 8px;
}

.price {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
}

.buy {
  padding: 9px 16px;
  border: 0;
  border-radius: 8px;
  background-color: #1f5f4a;
  color: #ffffff;
  font-weight: 600;
  cursor: pointer;
}

.buy:hover {
  background-color: #174837;
}`,
  },
  {
    id: 'product-gallery',
    title: 'Product gallery',
    category: 'shop',
    summary: 'One large picture, and small ones to choose another.',
    keywords: 'images thumbnails photos picture viewer carousel',
    start: '.gallery',
    html: `<div class="gallery">
  <div class="stage">
    <img class="photo green" src="${greenJacket}" alt="The jacket in green">
    <img class="photo rust" src="${rustJacket}" alt="The jacket in rust">
    <img class="photo grey" src="${greyJacket}" alt="The jacket in grey">
  </div>
  <fieldset class="thumbs">
    <legend class="legend">Colour</legend>
    <label class="thumb"><input class="pick" type="radio" name="photo" value="green" checked><img class="small" src="${greenJacket}" alt="Green"></label>
    <label class="thumb"><input class="pick" type="radio" name="photo" value="rust"><img class="small" src="${rustJacket}" alt="Rust"></label>
    <label class="thumb"><input class="pick" type="radio" name="photo" value="grey"><img class="small" src="${greyJacket}" alt="Grey"></label>
  </fieldset>
</div>`,
    css: `.gallery {
  display: grid;
  gap: 14px;
  max-width: 440px;
}

.stage {
  overflow: hidden;
  border-radius: 14px;
}

.photo {
  display: none;
  width: 100%;
  aspect-ratio: 3 / 2;
  object-fit: cover;
}

.gallery:has([value='green']:checked) .green,
.gallery:has([value='rust']:checked) .rust,
.gallery:has([value='grey']:checked) .grey {
  display: block;
}

.thumbs {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: 0;
  padding: 0;
  border: 0;
}

.legend {
  margin-bottom: 8px;
  padding: 0;
  font-weight: 600;
}

.thumb {
  position: relative;
  overflow: hidden;
  border: 2px solid transparent;
  border-radius: 10px;
  cursor: pointer;
}

.thumb:has(:checked) {
  border-color: #1f5f4a;
}

.thumb:has(:focus-visible) {
  outline: 2px solid #1f5f4a;
  outline-offset: 2px;
}

.pick {
  position: absolute;
  opacity: 0;
}

.small {
  width: 76px;
  height: 56px;
  object-fit: cover;
}`,
  },
  {
    id: 'shopping-cart',
    title: 'Shopping cart',
    category: 'shop',
    summary: 'What is in the bag, how many of each, and the total.',
    keywords: 'bag basket checkout order summary quantity',
    start: '.cart',
    html: `<section class="cart" aria-labelledby="cart-title">
  <h1 class="title" id="cart-title">Your bag</h1>
  <ul class="lines">
    <li class="line">
      <img class="photo" src="${greenJacket}" alt="">
      <div class="info">
        <p class="name">Field jacket</p>
        <p class="detail">Green, medium</p>
      </div>
      <input class="amount" type="number" min="1" max="9" value="1" aria-label="Number of field jackets">
      <p class="price">€240</p>
    </li>
    <li class="line">
      <img class="photo" src="${greyJacket}" alt="">
      <div class="info">
        <p class="name">City coat</p>
        <p class="detail">Grey, small</p>
      </div>
      <input class="amount" type="number" min="1" max="9" value="1" aria-label="Number of city coats">
      <p class="price">€310</p>
    </li>
  </ul>
  <div class="total">
    <p class="sum">Total</p>
    <p class="sum">€550</p>
  </div>
  <button class="pay" type="button">Go to checkout</button>
</section>`,
    css: `.cart {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 520px;
  padding: 24px;
  background-color: #ffffff;
  border: 1px solid #d5dbe4;
  border-radius: 14px;
}

.title {
  margin: 0;
  font-size: 22px;
  line-height: 1.2;
}

.lines {
  margin: 0;
  padding: 0;
  list-style: none;
}

.line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 14px;
  padding: 14px 0;
  border-top: 1px solid #d5dbe4;
}

.photo {
  width: 72px;
  height: 56px;
  border-radius: 8px;
  object-fit: cover;
}

.info {
  flex: 1 1 110px;
}

.name {
  margin: 0;
  font-weight: 600;
}

.detail {
  margin: 0;
  color: #55606f;
  font-size: 14px;
}

.amount {
  width: 60px;
  padding: 6px 8px;
  background-color: #ffffff;
  border: 1px solid #7d899a;
  border-radius: 6px;
}

.price {
  min-width: 48px;
  margin: 0;
  font-weight: 600;
  text-align: end;
}

.total {
  display: flex;
  justify-content: space-between;
  padding-top: 14px;
  border-top: 2px solid #1c2430;
}

.sum {
  margin: 0;
  font-size: 19px;
  font-weight: 700;
}

.pay {
  padding: 12px 20px;
  border: 0;
  border-radius: 8px;
  background-color: #1f5f4a;
  color: #ffffff;
  font-weight: 600;
  cursor: pointer;
}

.pay:hover {
  background-color: #174837;
}`,
    limit: 'Changing a number does not change the total. That needs JavaScript.',
  },
]
