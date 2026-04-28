import React, { useState } from 'react';

const TaskList = ({ tasks, onToggleTask, onDeleteTask, theme }) => {
  const [filter, setFilter] = useState('all');
  
  const filteredTasks = tasks.filter(task => {
    if (filter === 'pending') return !task.completed;
    if (filter === 'completed') return task.completed;
    return true;
  });

  const getThemeColor = () => {
    const colors = {
      'vinyl-record': 'border-gray-600',
      'sound-studio': 'border-cyan-500',
      'nightclub': 'border-pink-500',
      'radio-classic': 'border-amber-500',
      'nature-sounds': 'border-emerald-500',
      'sci-fi-console': 'border-cyan-500',
      '8bit-game': 'border-lime-500',
      'minimal-audio': 'border-gray-500',
      'water-ripple': 'border-blue-500',
      'fire-visualizer': 'border-orange-500',
    };
    return colors[theme] || 'border-cyan-500';
  };

  return (
    <div className="bg-black/20 backdrop-blur-sm rounded-2xl p-4">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-semibold flex items-center gap-2">
          <i className="fas fa-list-check"></i> Tasks
        </h3>
        <div className="flex gap-2 text-sm">
          <button onClick={() => setFilter('all')} className={`px-2 py-1 rounded ${filter === 'all' ? 'bg-white/20' : 'hover:bg-white/10'}`}>All</button>
          <button onClick={() => setFilter('pending')} className={`px-2 py-1 rounded ${filter === 'pending' ? 'bg-white/20' : 'hover:bg-white/10'}`}>Pending</button>
          <button onClick={() => setFilter('completed')} className={`px-2 py-1 rounded ${filter === 'completed' ? 'bg-white/20' : 'hover:bg-white/10'}`}>Done</button>
        </div>
      </div>
      
      <div className="space-y-2 max-h-[500px] overflow-y-auto">
        {filteredTasks.length === 0 ? (
          <div className="text-center py-12 opacity-50">
            <i className="fas fa-inbox text-4xl mb-2"></i>
            <p>No tasks</p>
            <p className="text-xs">Say "Add task: ..."</p>
          </div>
        ) : (
          filteredTasks.map(task => (
            <div
              key={task.id}
              className={`p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-all group border-l-4 ${getThemeColor()}`}
            >
              <div className="flex items-start gap-3">
                <button
                  onClick={() => onToggleTask(task.id)}
                  className="mt-0.5 flex-shrink-0"
                >
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                    task.completed 
                      ? 'bg-green-500 border-green-500 checkmark-complete' 
                      : 'border-white/50 hover:border-white'
                  }`}>
                    {task.completed && <i className="fas fa-check text-white text-xs"></i>}
                  </div>
                </button>
                <div className="flex-1">
                  <p className={`text-sm ${task.completed ? 'line-through opacity-50' : ''}`}>
                    {task.text}
                  </p>
                  <p className="text-xs opacity-40 mt-1">
                    {new Date(task.createdAt).toLocaleTimeString()}
                  </p>
                </div>
                <button
                  onClick={() => onDeleteTask(task.id)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity text-red-400 hover:text-red-300"
                >
                  <i className="fas fa-trash-alt"></i>
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default TaskList;