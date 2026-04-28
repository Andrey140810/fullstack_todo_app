import { configureStore } from '@reduxjs/toolkit';
import {
	todosApiMiddleware,
	todosApiReducer,
	todosApiReducerPath,
} from '../services/todosApi';

export const store = configureStore({
	reducer: {
		[todosApiReducerPath]: todosApiReducer,
	},

	middleware: (getDefaultMiddleware) =>
		getDefaultMiddleware().concat(todosApiMiddleware),
});
