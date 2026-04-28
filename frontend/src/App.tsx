import { useEffect, useMemo, useRef, useState } from 'react';
import {
	useGetTodosQuery,
	useAddTodoMutation,
	useUpdateTodoMutation,
	useDeleteTodoMutation,
} from './hooks';

export default function App() {
	const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
	const [text, setText] = useState('');
	const [editingId, setEditingId] = useState<string | null>(null);
	const focusRef = useRef<HTMLInputElement>(null);
	const { data: todos, isLoading, isError } = useGetTodosQuery();
	const [addTodo, { isLoading: isAdding }] = useAddTodoMutation();
	const [updateTodo, { isLoading: isUpdating }] = useUpdateTodoMutation();
	const [deleteTodo] = useDeleteTodoMutation();

	const filteredTodos = useMemo(() => {
		if (!todos) return [];
		if (filter === 'active') return todos.filter((t) => !t.completed);
		if (filter === 'completed') return todos.filter((t) => t.completed);
		return todos;
	}, [todos, filter]);

	const stats = {
		total: todos?.length || 0,
		active: todos?.filter((t) => !t.completed).length || 0,
		completed: todos?.filter((t) => t.completed).length || 0,
	};

	useEffect(() => {
		focusRef.current?.focus();
	}, [editingId]);

	const handleSubmit = async (text: string) => {
		if (!text.trim()) return;

		try {
			if (editingId !== null) {
				await updateTodo({ id: editingId, text }).unwrap();
				setText('');
			} else {
				await addTodo({ text }).unwrap();
				setText('');
			}
		} catch (err) {
			alert(`Не удалось добавить задачу, попробуйте еще раз ${err}`);
		} finally {
			setEditingId(null);
		}
	};

	const handleToggle = (id: string, currentCompleted: boolean) => {
		updateTodo({ id, completed: !currentCompleted });
	};

	const handleDelete = (id: string) => {
		if (window.confirm('Удалить задачу?')) {
			deleteTodo(id);
		}
	};

	const handleUpdate = (id: string, text: string) => {
		setEditingId(id);
		setText(text);
	};

	const handleCancel = () => {
		setEditingId(null);
		setText('');
	};

	return (
		<div className="container py-4" style={{ maxWidth: '720px' }}>
			<header className="d-flex justify-content-between align-items-center mb-4">
				<h1 className="h3 mb-0">📝 Мои задачи</h1>
				<span className="badge bg-primary rounded-pill">
					{stats.active} активно
				</span>
			</header>
			<section className="mb-4">
				<form
					onSubmit={(e) => {
						e.preventDefault();
						handleSubmit(text);
					}}
					className="d-flex gap-2"
				>
					<input
						type="text"
						className="form-control"
						placeholder={
							editingId
								? 'Редактировать...'
								: 'Что нужно сделать?'
						}
						disabled={isAdding}
						value={text}
						ref={focusRef}
						onChange={(e) => setText(e.target.value)}
					/>
					{editingId ? (
						<div className="d-flex gap-2">
							<button
								disabled={isUpdating || !text.trim()}
								type="submit"
								className="btn btn-success"
							>
								{isUpdating ? (
									<span
										className="spinner-border spinner-border-sm"
										role="status"
									/>
								) : (
									'Сохранить'
								)}
							</button>
							<button
								className="btn btn-danger"
								onClick={handleCancel}
							>
								Отмена
							</button>
						</div>
					) : (
						<button
							type="submit"
							className="btn btn-success"
							disabled={isAdding || !text.trim()}
						>
							{isAdding ? (
								<span
									className="spinner-border spinner-border-sm"
									role="status"
								/>
							) : (
								'Добавить'
							)}
						</button>
					)}
				</form>
			</section>
			<section className="d-flex justify-content-between align-items-center mb-3">
				<div className="btn-group" role="group">
					{(['all', 'active', 'completed'] as const).map((f) => (
						<button
							key={f}
							type="button"
							className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-outline-primary'}`}
							onClick={() => setFilter(f)}
						>
							{f === 'all' && 'Все'}
							{f === 'active' && 'Активные'}
							{f === 'completed' && 'Завершенные'}
						</button>
					))}
				</div>
				<small className="text-muted">
					Всего: {stats.total} | Готово: {stats.completed}
				</small>
			</section>
			<section>
				{isLoading && (
					<div className="text-center py-5">
						<div
							className="spinner-border text-primary"
							role="status"
						>
							<span className="visually-hidden">Загрузка...</span>
						</div>
					</div>
				)}
				{isError && (
					<div className="alert alert-danger" role="alert">
						❌ Не удалось загрузить задачи. Проверьте соединение.
					</div>
				)}
				{!isLoading && !isError && filteredTodos.length === 0 && (
					<div className="text-center text-muted py-4">
						{filter === 'all'
							? '🎉 Список пуст. Добавьте первую задачу!'
							: `Нет ${filter === 'active' ? 'активных' : 'завершенных'} задач`}
					</div>
				)}
				<ul className="list-group">
					{filteredTodos?.map((todo) => (
						<li
							key={todo.id}
							className="list-group-item d-flex justify-content-between align-items-start gap-3"
						>
							<div className="form-check d-flex align-items-center gap-2 flex-grow-1">
								<input
									type="checkbox"
									className="form-check-input"
									checked={todo.completed}
									onChange={() =>
										handleToggle(todo.id, todo.completed)
									}
									id={`todo-${todo.id}`}
								/>
								<label
									htmlFor={`todo-${todo.id}`}
									className={`form-check-label mb-0 ${todo.completed ? 'text-decoration-line-through text-muted' : ''}`}
								>
									{todo.text}
								</label>
							</div>
							<div className="d-flex flex-column align-items-end gap-1">
								<small
									className="text-muted"
									title={todo.createdAt}
								>
									{new Date(
										todo.createdAt,
									).toLocaleDateString('ru-RU', {
										day: '2-digit',
										month: '2-digit',
										year: 'numeric',
									})}
								</small>
								<button
									className="btn btn-sm btn-outline-primary"
									onClick={() =>
										handleUpdate(todo.id, todo.text)
									}
								>
									Редактировать
								</button>
								<button
									className="btn btn-sm btn-outline-danger"
									onClick={() => handleDelete(todo.id)}
									aria-label="Удалить задачу"
								>
									🗑️
								</button>
							</div>
						</li>
					))}
				</ul>
			</section>
			<footer className="mt-5 text-center text-muted small">
				Fullstack Todo • React + Redux Toolkit + Node.js
			</footer>
		</div>
	);
}
