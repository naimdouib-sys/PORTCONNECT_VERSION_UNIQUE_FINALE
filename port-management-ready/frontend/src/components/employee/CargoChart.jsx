import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts'

const COLOR_PALETTE = ['#0d6efd', '#198754', '#0dcaf0', '#ffc107', '#dc3545', '#6c757d']

export default function CargoChart({ cargoData = [] }) {
  const chartData = cargoData.map((item, index) => ({
    category: item.category || item.name || 'Inconnu',
    percentage: item.percentage || item.value || 0,
    quantity: item.quantity ? `${item.quantity} TEU` : `${item.count || 0} unités`,
    color: COLOR_PALETTE[index % COLOR_PALETTE.length]
  }))

  return (
    <div className="card shadow-sm border-0 h-100">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div>
            <h6 className="card-title fw-bold m-0">Répartition du Fret</h6>
            <small className="text-muted">Volume par catégorie</small>
          </div>
          <span className="badge bg-primary-subtle text-primary fw-semibold">
            {chartData.length} catégories
          </span>
        </div>

        {chartData.length === 0 ? (
          <div className="text-center py-4 text-muted">
            <i className="bi bi-box-seam fs-2 d-block mb-2"></i>
            <small>Aucune donnée de fret disponible</small>
          </div>
        ) : (
          <div style={{ width: '100%', height: 220 }}>
            <ResponsiveContainer>
              <BarChart layout="vertical" data={chartData} margin={{ top: 0, right: 20, left: 10, bottom: 0 }}>
                <XAxis type="number" hide />
                <YAxis dataKey="category" type="category" axisLine={false} tickLine={false} tick={{ fill: '#212529', fontSize: 12 }} width={90} />
                <Tooltip 
                  formatter={(value, name, item) => [`${value}% (${item.payload.quantity})`, 'Part']}
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', border: 'none', color: '#fff' }}
                />
                <Bar dataKey="percentage" radius={[0, 6, 6, 0]} barSize={16}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  )
}