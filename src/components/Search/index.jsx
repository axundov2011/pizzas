import React, { useState, useRef, useMemo, useEffect } from "react";
import { Input } from "reactstrap";
import { Search, X } from "react-feather";
import styles from "./Search.module.scss";
import { setsearchValue } from "../../redux/slices/filterSlice";
import debounce from "lodash.debounce";
import { useDispatch } from "react-redux";
import { useLocale } from "../../i18n/LocaleContext";

const SearchInput = () => {
  const dispatch = useDispatch();
  const { t } = useLocale();
  const [value, setValue] = useState("");
  const inputRef = useRef();

  const updateSearchValue = useMemo(
    () =>
      debounce((searchValue) => {
        dispatch(setsearchValue(searchValue));
      }, 500),
    [dispatch]
  );

  useEffect(() => () => updateSearchValue.cancel(), [updateSearchValue]);

  const onClickClear = () => {
    updateSearchValue.cancel();
    dispatch(setsearchValue(""));
    setValue("");
    inputRef.current.focus();
  };

  const onchangeInput = (e) => {
    setValue(e.target.value);
    updateSearchValue(e.target.value);
  };

  return (
    <div className={styles.root}>
      <Search className={styles.search} />
      <Input
        ref={inputRef}
        value={value}
        onChange={(e) => onchangeInput(e)}
        className={styles.input}
        placeholder={t.searchPlaceholder}
        aria-label={t.searchPlaceholder}
      />
      {value && (
        <button
          type="button"
          className={styles.closeButton}
          onClick={onClickClear}
          aria-label={t.searchPlaceholder}
        >
          <X className={styles.close} />
        </button>
      )}
    </div>
  );
};

export default SearchInput;
