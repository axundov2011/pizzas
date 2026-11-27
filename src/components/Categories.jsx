import React from "react";
import { useLocale } from "../i18n/LocaleContext";


const Categories = ({categoryId, onChangeCategoryType, }) => {
  const { t } = useLocale();
  return (
    <div>
      <div className="categories">
        <ul>
          {t.categories.map((categoryName, i) => {
              return (
                <li
                  onClick={() => onChangeCategoryType(i)}
                  className={categoryId === i ? "active" : ""}
                  key={i}
                >
                  {categoryName}
                </li>
              );
            })}
        </ul>
      </div>
    </div>
  );
};

export default Categories;
