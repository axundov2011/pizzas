import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { get, ref } from "firebase/database";
import { getFirebaseDatabase } from "../firebase";
import { useDispatch } from "react-redux";
import { addItem } from "../redux/slices/cartSlice";
import { useLocale } from "../i18n/LocaleContext";
import { localizePizzaTitle } from "../i18n/translations";
import { getPizzaVariantPrice } from "../utils/pizza";

const FullPizza = () => {
  const [pizza, setPizza] = useState(null);
  const [error, setError] = useState(null);
  const [activeType, setActiveType] = useState(0);
  const [activeSize, setActiveSize] = useState(0);
  const { id } = useParams();
  const dispatch = useDispatch();
  const { locale, t } = useLocale();

  useEffect(() => {
    let active = true;

    const fetchPizza = async () => {
      try {
        const snapshot = await get(
          ref(getFirebaseDatabase(), `pizzas/${id}`)
        );
        if (active) {
          if (snapshot.exists()) {
            const nextPizza = { ...snapshot.val(), id };
            setPizza(nextPizza);
            setActiveType(nextPizza.types?.[0] ?? 0);
            setActiveSize(0);
          } else {
            setError(t.notFound);
          }
        }
      } catch (fetchError) {
        if (active) {
          setError(fetchError.message);
        }
      }
    };

    fetchPizza();
    return () => {
      active = false;
    };
  }, [id, t.notFound]);

  if (error) {
    return (
      <div className="container">
        <p>{error}</p>
        <Link to="/">{t.backToMenu}</Link>
      </div>
    );
  }

  if (!pizza) {
    return <p className="product-loading">{t.loading}</p>;
  }

  const localizedTitle = localizePizzaTitle(pizza.id, pizza.title, locale);
  const selectedPrice = getPizzaVariantPrice(pizza.price, activeSize);
  const selectedSize = pizza.sizes[activeSize];
  const addToCart = () => {
    dispatch(
      addItem({
        id: pizza.id,
        title: localizedTitle,
        price: selectedPrice,
        imageUrl: pizza.imageUrl,
        type: activeType,
        size: selectedSize,
      })
    );
  };

  return (
    <div className="product-page">
      <Link to="/" className="product-page__back">{t.backToMenu}</Link>
      <div className="product-page__image">
        <img src={pizza.imageUrl} alt={localizedTitle} />
      </div>
      <div className="product-page__content">
        <span className="product-page__eyebrow">React Pizza</span>
        <h2>{localizedTitle}</h2>
        <div className="pizza-block__selector">
          <ul>
            {pizza.types.map((type) => (
              <li
                key={type}
                className={activeType === type ? "active" : ""}
                onClick={() => setActiveType(type)}
              >
                {t.dough[type]}
              </li>
            ))}
          </ul>
          <ul>
            {pizza.sizes.map((size, index) => (
              <li
                key={size}
                className={activeSize === index ? "active" : ""}
                onClick={() => setActiveSize(index)}
              >
                {size} {t.cm}
              </li>
            ))}
          </ul>
        </div>
        <div className="product-page__actions">
          <strong>{selectedPrice} {t.currency}</strong>
          <button type="button" className="button" onClick={addToCart}>
            {t.add}
          </button>
        </div>
      </div>
    </div>
  );
};

export default FullPizza;
