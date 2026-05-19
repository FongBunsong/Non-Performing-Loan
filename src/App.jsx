import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  BellRing,
  Building2,
  CalendarRange,
  CircleDollarSign,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import './App.css'

const monthlyPortfolio = [
  { month: 'Jan', portfolio: 128.2, npl: 4.2, nplRatio: 3.28, newNpl: 0.6, cure: 0.8 },
  { month: 'Feb', portfolio: 129.1, npl: 4.4, nplRatio: 3.41, newNpl: 0.7, cure: 0.5 },
  { month: 'Mar', portfolio: 130.2, npl: 4.8, nplRatio: 3.69, newNpl: 0.9, cure: 0.5 },
  { month: 'Apr', portfolio: 131.4, npl: 5.2, nplRatio: 3.96, newNpl: 1.0, cure: 0.4 },
  { month: 'May', portfolio: 132.7, npl: 5.3, nplRatio: 3.99, newNpl: 0.6, cure: 0.5 },
  { month: 'Jun', portfolio: 133.0, npl: 5.7, nplRatio: 4.29, newNpl: 1.1, cure: 0.4 },
]

const loanAccounts = [
  { id: 'LN-1001', borrower: 'Horizon Foods', branch: 'Bangkok', sector: 'Food', outstanding: 0.73, dpd: 121, stage: 'NPL', nextAction: 'Legal review' },
  { id: 'LN-1002', borrower: 'Mekong Auto', branch: 'Chiang Mai', sector: 'Automotive', outstanding: 0.58, dpd: 88, stage: 'SMA-3', nextAction: 'Restructuring offer' },
  { id: 'LN-1003', borrower: 'Riverside Textile', branch: 'Bangkok', sector: 'Manufacturing', outstanding: 1.2, dpd: 152, stage: 'NPL', nextAction: 'Collateral valuation' },
  { id: 'LN-1004', borrower: 'Bright Retail', branch: 'Phuket', sector: 'Retail', outstanding: 0.31, dpd: 65, stage: 'SMA-2', nextAction: 'Field collection' },
  { id: 'LN-1005', borrower: 'Andaman Cargo', branch: 'Phuket', sector: 'Logistics', outstanding: 0.96, dpd: 137, stage: 'NPL', nextAction: 'Settlement negotiation' },
  { id: 'LN-1006', borrower: 'Lanna Hotels', branch: 'Chiang Mai', sector: 'Hospitality', outstanding: 0.46, dpd: 97, stage: 'SMA-3', nextAction: 'Escalate to committee' },
  { id: 'LN-1007', borrower: 'Siam Printworks', branch: 'Bangkok', sector: 'Manufacturing', outstanding: 0.62, dpd: 45, stage: 'SMA-2', nextAction: 'Reminder and site visit' },
]

const branchTargets = {
  Bangkok: 3.8,
  'Chiang Mai': 3.6,
  Phuket: 3.5,
}

const pieColors = ['#0f766e', '#0891b2', '#f59e0b', '#ea580c', '#b91c1c']

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 2,
})

const numberFormatter = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const formatInMillions = (value) => currencyFormatter.format(value * 1_000_000)

const getDpdSeverity = (dpd) => {
  if (dpd >= 120) return 'critical'
  if (dpd >= 90) return 'high'
  if (dpd >= 60) return 'watch'
  return 'moderate'
}

function App() {
  const [selectedBranch, setSelectedBranch] = useState('All')
  const [minDpd, setMinDpd] = useState(60)

  const branches = useMemo(() => ['All', ...Object.keys(branchTargets)], [])

  const filteredAccounts = useMemo(
    () =>
      loanAccounts.filter(
        (loan) =>
          (selectedBranch === 'All' || loan.branch === selectedBranch) &&
          loan.dpd >= minDpd,
      ),
    [selectedBranch, minDpd],
  )

  const branchExposure = useMemo(() => {
    return Object.entries(branchTargets).map(([branch, target]) => {
      const accounts = loanAccounts.filter((loan) => loan.branch === branch)
      const exposure = accounts.reduce((sum, loan) => sum + loan.outstanding, 0)
      const nplExposure = accounts
        .filter((loan) => loan.stage === 'NPL')
        .reduce((sum, loan) => sum + loan.outstanding, 0)
      return {
        branch,
        exposure,
        nplExposure,
        ratio: exposure ? (nplExposure / exposure) * 100 : 0,
        target,
      }
    })
  }, [])

  const sectorExposure = useMemo(() => {
    const grouped = loanAccounts.reduce((acc, loan) => {
      acc[loan.sector] = (acc[loan.sector] ?? 0) + loan.outstanding
      return acc
    }, {})
    return Object.entries(grouped).map(([name, value]) => ({ name, value }))
  }, [])

  const totalWatchlistExposure = filteredAccounts.reduce(
    (sum, loan) => sum + loan.outstanding,
    0,
  )

  const criticalAccounts = filteredAccounts.filter((loan) => loan.dpd >= 120)

  const latestMonth = monthlyPortfolio.at(-1)
  const previousMonth = monthlyPortfolio.at(-2)
  const nplDelta = latestMonth.nplRatio - previousMonth.nplRatio
  const cureRate = (latestMonth.cure / latestMonth.newNpl) * 100

  const hasThreeMonthIncrease =
    monthlyPortfolio.at(-1).nplRatio > monthlyPortfolio.at(-2).nplRatio &&
    monthlyPortfolio.at(-2).nplRatio > monthlyPortfolio.at(-3).nplRatio

  const alerts = [
    hasThreeMonthIncrease && {
      id: 'trend-up',
      level: 'high',
      title: 'NPL ratio has increased for three consecutive months',
      detail: 'Escalate to credit risk committee and review underwriting criteria.',
    },
    cureRate < 65 && {
      id: 'low-cure',
      level: 'medium',
      title: 'Cure rate dropped below 65%',
      detail: `Current cure rate is ${numberFormatter.format(cureRate)}%. Intensify rehabilitation playbook.`,
    },
    criticalAccounts.length > 2 && {
      id: 'critical-dpd',
      level: 'critical',
      title: `${criticalAccounts.length} accounts are above 120 DPD`,
      detail: 'Prioritize legal and collateral actions for top exposures this week.',
    },
  ].filter(Boolean)

  // Google Sheets integration placeholder:
  // 1) Create a service account and share your sheet.
  // 2) Replace this mock dataset with fetched rows.
  // Example:
  // const fetchGoogleSheetsData = async () => {
  //   const response = await fetch('YOUR_GOOGLE_APPS_SCRIPT_OR_API_URL')
  //   const rows = await response.json()
  //   return rows
  // }

  return (
    <main className="dashboard">
      <header className="hero">
        <div>
          <p className="eyebrow">Credit Risk Monitoring</p>
          <h1>Non-Performing Loan Early Warning Center</h1>
          <p className="subtitle">
            Interactive monitoring for portfolio health, delinquency movement, and
            branch-level NPL pressure.
          </p>
        </div>
        <div className="hero-meta">
          <span>
            <CalendarRange size={16} /> Reporting Month: {latestMonth.month} 2026
          </span>
          <span>
            <BellRing size={16} /> Active Alerts: {alerts.length}
          </span>
        </div>
      </header>

      <section className="filters card">
        <label>
          <Building2 size={16} /> Branch
          <select
            value={selectedBranch}
            onChange={(event) => setSelectedBranch(event.target.value)}
          >
            {branches.map((branch) => (
              <option key={branch} value={branch}>
                {branch}
              </option>
            ))}
          </select>
        </label>

        <label>
          <ShieldAlert size={16} /> Minimum DPD: <strong>{minDpd}+</strong>
          <input
            type="range"
            min="30"
            max="150"
            step="15"
            value={minDpd}
            onChange={(event) => setMinDpd(Number(event.target.value))}
          />
        </label>
      </section>

      <section className="kpis">
        <article className="card kpi">
          <p>Total Portfolio</p>
          <h2>{formatInMillions(latestMonth.portfolio)}</h2>
          <span>
            <CircleDollarSign size={15} /> Book size (in million USD)
          </span>
        </article>
        <article className="card kpi">
          <p>Current NPL Ratio</p>
          <h2>{numberFormatter.format(latestMonth.nplRatio)}%</h2>
          <span className={nplDelta >= 0 ? 'negative' : 'positive'}>
            <TrendingUp size={15} /> {nplDelta >= 0 ? '+' : ''}
            {numberFormatter.format(nplDelta)}pp vs last month
          </span>
        </article>
        <article className="card kpi">
          <p>Cure Rate</p>
          <h2>{numberFormatter.format(cureRate)}%</h2>
          <span>{cureRate < 65 ? 'Below target' : 'Within target'} of 65%</span>
        </article>
        <article className="card kpi">
          <p>Watchlist Exposure</p>
          <h2>{formatInMillions(totalWatchlistExposure)}</h2>
          <span>{filteredAccounts.length} accounts in current filter</span>
        </article>
      </section>

      <section className="charts-grid">
        <article className="card chart-card large">
          <div className="card-title-row">
            <h3>NPL Trend vs Total Portfolio</h3>
            <p>6-month movement</p>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={monthlyPortfolio}>
              <defs>
                <linearGradient id="nplFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f97316" stopOpacity={0.7} />
                  <stop offset="95%" stopColor="#f97316" stopOpacity={0.08} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#d6dde8" />
              <XAxis dataKey="month" />
              <YAxis yAxisId="left" unit="m" />
              <YAxis yAxisId="right" orientation="right" unit="%" />
              <Tooltip />
              <Legend />
              <Area
                yAxisId="left"
                type="monotone"
                dataKey="npl"
                name="NPL Amount"
                stroke="#f97316"
                fill="url(#nplFill)"
                strokeWidth={2}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="nplRatio"
                name="NPL Ratio"
                stroke="#0f766e"
                strokeWidth={3}
                dot={{ r: 4 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </article>

        <article className="card chart-card">
          <div className="card-title-row">
            <h3>Branch NPL Ratio</h3>
            <p>Compared with target</p>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={branchExposure}>
              <CartesianGrid strokeDasharray="3 3" stroke="#d6dde8" />
              <XAxis dataKey="branch" />
              <YAxis unit="%" />
              <Tooltip />
              <Legend />
              <Bar dataKey="ratio" fill="#0891b2" name="Actual NPL Ratio" />
              <Bar dataKey="target" fill="#94a3b8" name="Target Ratio" />
            </BarChart>
          </ResponsiveContainer>
        </article>

        <article className="card chart-card">
          <div className="card-title-row">
            <h3>Sector Risk Concentration</h3>
            <p>Exposure mix</p>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={sectorExposure}
                dataKey="value"
                nameKey="name"
                innerRadius={55}
                outerRadius={90}
                label
              >
                {sectorExposure.map((sector, index) => (
                  <Cell key={sector.name} fill={pieColors[index % pieColors.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => formatInMillions(value)} />
            </PieChart>
          </ResponsiveContainer>
        </article>

        <article className="card chart-card large">
          <div className="card-title-row">
            <h3>Flow of New NPL vs Cured Amount</h3>
            <p>Monthly quality flow</p>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={monthlyPortfolio}>
              <CartesianGrid strokeDasharray="3 3" stroke="#d6dde8" />
              <XAxis dataKey="month" />
              <YAxis unit="m" />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="newNpl"
                stroke="#b91c1c"
                strokeWidth={3}
                name="New NPL"
              />
              <Line
                type="monotone"
                dataKey="cure"
                stroke="#0f766e"
                strokeWidth={3}
                name="Cured"
              />
            </LineChart>
          </ResponsiveContainer>
        </article>
      </section>

      <section className="bottom-grid">
        <article className="card alerts">
          <h3>
            <AlertTriangle size={18} /> Priority Alerts
          </h3>
          {alerts.map((alert) => (
            <div key={alert.id} className={`alert-item ${alert.level}`}>
              <p>{alert.title}</p>
              <span>{alert.detail}</span>
            </div>
          ))}
        </article>

        <article className="card table-card">
          <h3>Watchlist Accounts</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Borrower</th>
                  <th>Branch</th>
                  <th>DPD</th>
                  <th>Outstanding</th>
                  <th>Next Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredAccounts.map((loan) => (
                  <tr key={loan.id}>
                    <td>{loan.id}</td>
                    <td>{loan.borrower}</td>
                    <td>{loan.branch}</td>
                    <td>
                      <span className={`severity ${getDpdSeverity(loan.dpd)}`}>
                        {loan.dpd}
                      </span>
                    </td>
                    <td>{formatInMillions(loan.outstanding)}</td>
                    <td>{loan.nextAction}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
      </section>
    </main>
  )
}

export default App
