import React, { useState,  useRef, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { setSort } from "../redux/slices/filterSlice";
import { useLocale } from "../i18n/LocaleContext";


export const sortList = [
  { sortProperty: "rating" },
  { sortProperty: "-rating" },
  { sortProperty: "price" },
  { sortProperty: "-price" },
  { sortProperty: "title" },
  { sortProperty: "-title" },
];
 
 export const Sort = () => {
  const dispatch = useDispatch();
  const sort = useSelector((state) => state.filter.sort);
  const { t } = useLocale();
  const [openLabel, setOpenLabel] = useState(false);
  const sortRef = useRef()

  const onClickList = (obj) => {
    // onChangeSort(i);
    dispatch(setSort(obj));
    setOpenLabel(false);
  };


  useEffect(() => {
    const handleClickOutside = (event) => {
      if (sortRef.current && !sortRef.current.contains(event.target)) {
        setOpenLabel(false);
      }
    };

    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  return (
    <div ref={sortRef} className="sort">
      <div className="sort__label">
        <svg
          width="10"
          height="6"
          viewBox="0 0 10 6"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M10 5C10 5.16927 9.93815 5.31576 9.81445 5.43945C9.69075 5.56315 9.54427 5.625 9.375 5.625H0.625C0.455729 5.625 0.309245 5.56315 0.185547 5.43945C0.061849 5.31576 0 5.16927 0 5C0 4.83073 0.061849 4.68424 0.185547 4.56055L4.56055 0.185547C4.68424 0.061849 4.83073 0 5 0C5.16927 0 5.31576 0.061849 5.43945 0.185547L9.81445 4.56055C9.93815 4.68424 10 4.83073 10 5Z"
            fill="#2C2C2C"
          />
        </svg>
        <b>{t.sortLabel}</b>
        <button type="button" onClick={() => setOpenLabel(!openLabel)}>
          {t.sortOptions[sort.sortProperty]}
        </button>
      </div>
      {openLabel && (
        <div className="sort__popup">
          <ul>
            {sortList &&
              sortList.map((data, i) => (
                <li
                  onClick={() => onClickList(data)}
                  className={
                    sort.sortProperty === data.sortProperty ? "active" : ""
                  }
                  key={i}
                >
                  {t.sortOptions[data.sortProperty]}
                </li>
              ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default Sort;
