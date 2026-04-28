import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export type Todo = {
	id: string;
	createdAt: string;
	text: string;
	completed: boolean;
};

export type CreateTodo = { text: string };

type UpdateTodo = { id: string; text?: string; completed?: boolean };

export const todosApi = createApi({
	baseQuery: fetchBaseQuery({ baseUrl: 'http://localhost:3007/api' }),
	tagTypes: ['Todos'],
	endpoints: (builder) => ({
		getTodos: builder.query<Todo[], void>({
			query: () => '/todos',
			providesTags: ['Todos'],
		}),
		addTodo: builder.mutation<Todo, CreateTodo>({
			query: (newTodo) => ({
				method: 'POST',
				url: '/todos',
				body: newTodo,
			}),
			invalidatesTags: ['Todos'],
		}),
		updateTodo: builder.mutation<Todo, UpdateTodo>({
			query: ({ id, ...updateTodo }) => ({
				method: 'PATCH',
				url: `/todos/${id}`,
				body: updateTodo,
			}),
			invalidatesTags: ['Todos'],
		}),
		deleteTodo: builder.mutation<Todo | null, string>({
			query: (id: string) => ({
				method: 'DELETE',
				url: `/todos/${id}`,
			}),
			invalidatesTags: ['Todos'],
		}),
	}),
});

export const {
	useGetTodosQuery,
	useAddTodoMutation,
	useUpdateTodoMutation,
	useDeleteTodoMutation,
} = todosApi;

export const todosApiReducer = todosApi.reducer;
export const todosApiReducerPath = todosApi.reducerPath;
export const todosApiMiddleware = todosApi.middleware;
