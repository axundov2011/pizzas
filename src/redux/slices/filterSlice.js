import { createSlice } from "@reduxjs/toolkit"

const initialState = {
    searchValue: '',
    categoryId : 0,
    currentPage: 1,
    sort: {
        sortProperty: "rating",
    },
};

const filterSlice = createSlice({
    name: 'filters',
    initialState,
    reducers: {
        setCategoryId(state, action) {
            state.categoryId = action.payload;
        },
        setSort(state, action){
            state.sort = action.payload
        },
        setsearchValue(state, action) {
            state.searchValue = action.payload
        },
        setCurrentPage(state, action){
            state.currentPage = action.payload
        },
        setFilters(state, action) {
            state.sort = action.payload.sort || initialState.sort;
            state.currentPage = Math.max(1, Number(action.payload.currentPage) || 1);
            state.categoryId = Math.max(0, Number(action.payload.categoryId) || 0);
            state.searchValue = action.payload.searchValue || '';
        }
    }
}) 


export const {setCategoryId, setSort, setCurrentPage, setFilters, setsearchValue} = filterSlice.actions
export default filterSlice.reducer;