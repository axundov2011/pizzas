import React from 'react'
import { Link } from 'react-router-dom'
import emtyImg from '../assets/img/empty-cart.gif'
import { useLocale } from '../i18n/LocaleContext'
const CartEmty = () => {
  const { t } = useLocale();
  return (
<>
<div className="content">
    <div className="container container--cart">
      <div className="cart cart--empty">
        <h2>{t.emptyCart} <span>😕</span></h2>
        <p>{t.emptyCartDescription}</p>
        <img src={emtyImg} alt="Empty cart" />
        <Link to="/" className="button button--black">
          <span>{t.goBack}</span>
        </Link>
      </div>
    </div>
  </div>
</>
  )
}

export default CartEmty
