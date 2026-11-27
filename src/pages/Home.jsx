//hooklar
import React, { useEffect, useState, useCallback } from "react";
//Componentler
import Categories from "../components/Categories";
import Sort from "../components/Sort";
import PizzaBlok from "../components/PizzaBlok";
import { sortList } from "../components/Sort";
//skeleton
import Skeleton from "../components/PizzaBlok/Skleteton";
import { Pagination } from "../components/Pagination";
//Redux
// import {selectFilter} from "../redux/filter/selection"
import { useDispatch, useSelector } from "react-redux";
import {
  setCategoryId,
  setCurrentPage,
  setFilters,
} from "../redux/slices/filterSlice";
import { useNavigate } from "react-router-dom";
import qs from "qs";
import { fetchPizzas } from "../redux/slices/pizzaSlice";
import { useLocale } from "../i18n/LocaleContext";
import { toast } from "react-toastify";

const Home = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [filtersReady, setFiltersReady] = useState(false);
  const { t } = useLocale();

  const { items, status, totalPages, error } = useSelector(
    (state) => state.pizza
  );
  const { categoryId, sort, currentPage, searchValue } = useSelector(
    (state) => state.filter
  );

  const onChangeCategoryType = useCallback(
    (id) => {
      dispatch(setCategoryId(id));
      dispatch(setCurrentPage(1));
    },
    [dispatch]
  );

  const onChangePage = (number) => {
    dispatch(setCurrentPage(number));
  };

  const getPizzas = useCallback(() => {
    dispatch(
      fetchPizzas({
        currentPage,
        categoryId,
        sortProperty: sort.sortProperty,
        searchValue,
      })
    );
    window.scrollTo(0, 0);
  }, [categoryId, currentPage, dispatch, searchValue, sort.sortProperty]);

  useEffect(() => {
    if (window.location.search) {
      const params = qs.parse(window.location.search.substring(1));
      const selectedSort = sortList.find(
        (obj) => obj.sortProperty === params.sortProperty
      ) || sortList[0];

      dispatch(
        setFilters({
          ...params,
          sort: selectedSort,
        })
      );
    }
    setFiltersReady(true);
  }, [dispatch]);

  useEffect(() => {
    if (filtersReady) {
      getPizzas();
    }
  }, [filtersReady, getPizzas]);

  useEffect(() => {
    if (status === "error") {
      toast.error(error || t.loadErrorHint, { toastId: "pizza-load-error", autoClose: false });
    }
  }, [status, error, t.loadErrorHint]);

  useEffect(() => {
    if (filtersReady) {
      const queryString = qs.stringify({
        sortProperty: sort.sortProperty,
        categoryId,
        currentPage,
        searchValue,
      });
      navigate(`?${queryString}`, { replace: true });
    }
  }, [
    categoryId,
    currentPage,
    filtersReady,
    navigate,
    searchValue,
    sort.sortProperty,
  ]);

  const pizzas = items.map((pizza) => (
    <PizzaBlok key={pizza.id} {...pizza} />
  ));

  const Skeletons = [...new Array(6)].map((_, index) => (
    <Skeleton key={index} />
  ));

  return (
    <>
      <div className="content__top">
        <Categories
          categoryId={categoryId}
          onChangeCategoryType={onChangeCategoryType}
        />
        <Sort />
      </div>
      <h2 className="content__title">{t.menuTitle}</h2>
      {status === "error" ? (
        <div className="content_error-info">
          <h2>{t.loadErrorTitle} 😕</h2>
          <p>{t.loadErrorHint}</p>
        </div>
      ) : (
        <div className="content__items">
          {status === "loading" ? Skeletons : pizzas}
        </div>
      )}

      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          pageCount={totalPages}
          onChangePage={onChangePage}
        />
      )}
    </>
  );
};

export default Home;
