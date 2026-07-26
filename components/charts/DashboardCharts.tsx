'use client';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const barData = [
  { name: 'Jan', amount: 28000 },
  { name: 'Feb', amount: 35000 },
  { name: 'Mar', amount: 29000 },
  { name: 'Apr', amount: 42000 },
  { name: 'May', amount: 38000 },
  { name: 'Jun', amount: 51000 },
];

const pieData = [
  { name: 'Murabaha',   value: 50, color: '#1D9E75' },
  { name: 'Musharaka',  value: 25, color: '#EF9F27' },
  { name: 'Ijara',      value: 17, color: '#5DCAA5' },
  { name: 'Qard Hasan', value:  8, color: '#D85A30' },
];

export default function DashboardCharts() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Bar chart */}
      <div className="card">
        <h2 className="text-sm font-semibold text-gray-900 mb-4">Dib-u-bixinta — 6 Bilood</h2>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={barData} barSize={28}>
            <XAxis dataKey="name" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false}
                   tickFormatter={(v) => `$${(v/1000).toFixed(0)}k`} />
            <Tooltip formatter={(v: any) => [`$${v.toLocaleString()}`, 'Lacag']} />
            <Bar dataKey="amount" fill="#1D9E75" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Pie chart */}
      <div className="card">
        <h2 className="text-sm font-semibold text-gray-900 mb-4">Noocyada Maalgelin</h2>
        <ResponsiveContainer width="100%" height={180}>
          <PieChart>
            <Pie data={pieData} cx="50%" cy="50%" outerRadius={70} innerRadius={40}
                 dataKey="value" paddingAngle={3}>
              {pieData.map((entry, i) => (
                <Cell key={i} fill={entry.color} />
              ))}
            </Pie>
            <Legend iconType="circle" iconSize={8}
                    formatter={(v) => <span style={{ fontSize: 11 }}>{v}</span>} />
            <Tooltip formatter={(v: any) => [`${v}%`, 'Boqolkiiba']} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
