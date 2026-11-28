import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { addItem } from "../../redux/slices/cartSlice";
import { Button } from "reactstrap";
import { Link } from "react-router-dom";
import { useLocale } from "../../i18n/LocaleContext";
import { localizePizzaTitle } from "../../i18n/translations";
import { getPizzaVariantPrice } from "../../utils/pizza";
import { getImageUrl } from "../../api/config";

const PizzaBlok = ({ id, title, price, imageUrl, sizes, types, variants }) => {
  const dispatch = useDispatch();
  const { locale, t } = useLocale();
  const [activeType, setActiveType] = useState(types?.[0] ?? 0);
  const [activeSize, setActiveSize] = useState(0);
  const selectedSize = sizes?.[activeSize];
  const selectedPrice = getPizzaVariantPrice(
    price,
    activeSize,
    variants,
    activeType,
    selectedSize
  );
  const addedCount = useSelector(
    (state) =>
      state.cart.items.find(
        (item) =>
          item.id === id &&
          item.type === activeType &&
          item.size === selectedSize
      )?.count || 0
  );
  const localizedTitle = localizePizzaTitle(id, title, locale);

  const onClickAdd = () => {
    const item = {
      id,
      title: localizedTitle,
      price: selectedPrice,
      imageUrl,
      type: activeType,
      size: selectedSize,
    };
    dispatch(addItem(item));
  };



  return (
    <div className="pizza-block-wrapper">
      <div className="pizza-block">
        <Link to={`pizza/${id}`} className="pizza-block__link">
          <div className="pizza-block__image-wrap">
            <img
              className="pizza-block__image"
              src={getImageUrl(imageUrl)}
              alt={localizedTitle}
            />
            <span>{t.view}</span>
          </div>
          <h4 className="pizza-block__title">{localizedTitle}</h4>
        </Link>
        <div className="pizza-block__selector">
          <ul>
            {types &&
              types.map((typeId) => (
                <li
                  key={typeId}
                  onClick={() => setActiveType(typeId)}
                  className={activeType === typeId ? "active" : ""}
                >
                  {t.dough[typeId]}
                </li>
              ))}
          </ul>
          <ul>
            {sizes &&
              sizes.map((size, i) => (
                <li
                  onClick={() => setActiveSize(i)}
                  className={activeSize === i ? "active" : ""}
                  key={i}
                >
                  {size} {t.cm}
                </li>
              ))}
          </ul>
        </div>
        <div className="pizza-block__bottom">
          <div className="pizza-block__price">
            <small>{t.from}</small>
            <strong>
              {selectedPrice} {t.currency}
            </strong>
          </div>
          <Button
            onClick={onClickAdd}
            className="button button--outline button--add"
          >
            <svg
              width="12"
              height="12"
              viewBox="0 0 12 12"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M10.8 4.8H7.2V1.2C7.2 0.5373 6.6627 0 6 0C5.3373 0 4.8 0.5373 4.8 1.2V4.8H1.2C0.5373 4.8 0 5.3373 0 6C0 6.6627 0.5373 7.2 1.2 7.2H4.8V10.8C4.8 11.4627 5.3373 12 6 12C6.6627 12 7.2 11.4627 7.2 10.8V7.2H10.8C11.4627 7.2 12 6.6627 12 6C12 5.3373 11.4627 4.8 10.8 4.8Z"
                fill="white"
              />
            </svg>
            <span>{t.add}</span>
            {addedCount > 0 && <i>{addedCount}</i>}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default PizzaBlok;
