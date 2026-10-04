import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Code2 } from 'lucide-react';

const formatBytes = (bytes, decimals = 2) => {
  if (!+bytes) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
};

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-[#1a1a1a] border border-white/[0.05] p-3 rounded-xl shadow-xl">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: data.color }} />
          <span className="font-bold text-white text-sm">{data.name}</span>
        </div>
        <div className="text-xs text-gray-400 space-y-1">
          <p><span className="text-gray-500">Percentage:</span> {data.percentage}%</p>
          <p><span className="text-gray-500">Size:</span> {formatBytes(data.bytes)}</p>
          {data.fileCount > 0 && <p><span className="text-gray-500">Files:</span> {data.fileCount}</p>}
        </div>
      </div>
    );
  }
  return null;
};

const LanguagesView = ({ languages = [] }) => {
  if (!languages || languages.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-theme-text-muted">
        <Code2 className="w-12 h-12 mb-2 opacity-50" />
        <p>No language data available.</p>
      </div>
    );
  }

  // Filter out tiny percentages for the pie chart to keep it clean, but keep all in list
  const chartData = languages.filter(l => l.percentage >= 1);
  const otherPercentage = languages.filter(l => l.percentage < 1).reduce((acc, curr) => acc + curr.percentage, 0);
  
  if (otherPercentage > 0) {
    chartData.push({
      name: 'Other',
      percentage: Number(otherPercentage.toFixed(1)),
      color: '#444444',
      bytes: languages.filter(l => l.percentage < 1).reduce((acc, curr) => acc + curr.bytes, 0)
    });
  }

  return (
    <div className="flex flex-col md:flex-row h-full absolute inset-0">
      {/* Chart Section */}
      <div className="flex-1 min-h-[300px] md:min-h-0 border-b md:border-b-0 md:border-r border-theme-border-primary/10 p-6 flex flex-col relative">
        <h3 className="text-sm font-bold text-theme-text-primary mb-4 absolute top-4 left-6 z-10">Language Distribution</h3>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={80}
              outerRadius={120}
              paddingAngle={2}
              dataKey="percentage"
              stroke="none"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* List Section */}
      <div className="w-full md:w-[350px] bg-theme-bg-secondary/30 overflow-y-auto scrollbar-none p-4 flex flex-col gap-2">
        {languages.map((lang, idx) => (
          <div key={idx} className="flex items-center justify-between p-3 rounded-lg bg-theme-bg-primary border border-theme-border-primary/5 hover:border-theme-border-primary/20 transition-colors group">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full shadow-sm" style={{ backgroundColor: lang.color }} />
              <div>
                <p className="text-sm font-bold text-theme-text-primary group-hover:text-white transition-colors">{lang.name}</p>
                <p className="text-xs text-theme-text-muted">{formatBytes(lang.bytes)}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm font-bold text-theme-text-primary">{lang.percentage}%</p>
              {lang.fileCount > 0 && <p className="text-xs text-theme-text-muted">{lang.fileCount} files</p>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default LanguagesView;
