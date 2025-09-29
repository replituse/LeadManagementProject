import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, LineChart, Line, Tooltip, Legend } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";

interface ChartsProps {
  statusData: { status: string; count: number }[];
  sourceData: { source: string; count: number }[];
  conversionData: { date: string; count: number }[];
  onStatusPeriodChange?: (period: string) => void;
  onSourcePeriodChange?: (period: string) => void;
  onConversionPeriodChange?: (period: string) => void;
}

const STATUS_COLORS = {
  'New': '#e5e7eb',
  'Contacted': '#3b82f6', 
  'Qualified': '#8b5cf6',
  'Converted': '#10b981',
  'Lost': '#ef4444'
};

const SOURCE_COLORS = {
  'Website': '#3b82f6',
  'Referral': '#10b981',
  'Ad': '#8b5cf6',
  'Other': '#f59e0b'
};

export default function Charts({ 
  statusData, 
  sourceData, 
  conversionData, 
  onStatusPeriodChange,
  onSourcePeriodChange,
  onConversionPeriodChange
}: ChartsProps) {
  const [statusPeriod, setStatusPeriod] = useState("month");
  const [sourcePeriod, setSourcePeriod] = useState("month");
  const [conversionPeriod, setConversionPeriod] = useState("monthly");

  const handleStatusPeriodChange = (period: string) => {
    setStatusPeriod(period);
    onStatusPeriodChange?.(period);
  };

  const handleSourcePeriodChange = (period: string) => {
    setSourcePeriod(period);
    onSourcePeriodChange?.(period);
  };

  const handleConversionPeriodChange = (period: string) => {
    setConversionPeriod(period);
    onConversionPeriodChange?.(period);
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background p-3 border border-border rounded-lg shadow-lg">
          <p className="text-foreground font-medium">{label || payload[0].payload.status || payload[0].payload.source}</p>
          <p className="text-primary">
            {`${payload[0].name || 'Count'}: ${payload[0].value}`}
          </p>
          {payload[0].payload.percentage && (
            <p className="text-muted-foreground text-sm">
              {`${payload[0].payload.percentage.toFixed(1)}% of total`}
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  // Add percentage calculation for status data
  const statusDataWithPercentage = statusData.map(item => {
    const total = statusData.reduce((sum, d) => sum + d.count, 0);
    return {
      ...item,
      percentage: total > 0 ? (item.count / total) * 100 : 0
    };
  });

  const sourceDataWithPercentage = sourceData.map(item => {
    const total = sourceData.reduce((sum, d) => sum + d.count, 0);
    return {
      ...item,
      percentage: total > 0 ? (item.count / total) * 100 : 0
    };
  });

  return (
    <>
      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Leads by Status Chart */}
        <Card className="p-6 shadow-sm border border-border">
          <CardHeader className="flex flex-row items-center justify-between p-0 mb-6">
            <CardTitle className="text-lg font-semibold text-foreground">Leads by Status</CardTitle>
            <Select value={statusPeriod} onValueChange={handleStatusPeriodChange}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="month">This Month</SelectItem>
                <SelectItem value="week">This Week</SelectItem>
                <SelectItem value="today">Today</SelectItem>
              </SelectContent>
            </Select>
          </CardHeader>
          <CardContent className="p-0">
            <div className="h-64" data-testid="chart-status">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusDataWithPercentage}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={100}
                    paddingAngle={2}
                    dataKey="count"
                    label={({ status, percentage }) => `${status}: ${percentage.toFixed(1)}%`}
                    labelLine={false}
                  >
                    {statusDataWithPercentage.map((entry, index) => (
                      <Cell 
                        key={`status-cell-${index}`} 
                        fill={STATUS_COLORS[entry.status as keyof typeof STATUS_COLORS] || STATUS_COLORS.New}
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend 
                    verticalAlign="bottom" 
                    height={36}
                    formatter={(value, entry) => (
                      <span style={{ color: entry.color }}>{value}</span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        
        {/* Leads by Source Chart */}
        <Card className="p-6 shadow-sm border border-border">
          <CardHeader className="flex flex-row items-center justify-between p-0 mb-6">
            <CardTitle className="text-lg font-semibold text-foreground">Leads by Source</CardTitle>
            <Select value={sourcePeriod} onValueChange={handleSourcePeriodChange}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="month">This Month</SelectItem>
                <SelectItem value="week">This Week</SelectItem>
                <SelectItem value="today">Today</SelectItem>
              </SelectContent>
            </Select>
          </CardHeader>
          <CardContent className="p-0">
            <div className="h-64" data-testid="chart-source">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sourceDataWithPercentage} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis 
                    dataKey="source" 
                    tick={{ fontSize: 12 }}
                    angle={-45}
                    textAnchor="end"
                    height={60}
                  />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar 
                    dataKey="count" 
                    radius={[4, 4, 0, 0]}
                  >
                    {sourceDataWithPercentage.map((entry, index) => (
                      <Cell 
                        key={`source-cell-${index}`} 
                        fill={SOURCE_COLORS[entry.source as keyof typeof SOURCE_COLORS] || '#3b82f6'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Conversion Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 p-6 shadow-sm border border-border">
          <CardHeader className="flex flex-row items-center justify-between p-0 mb-6">
            <CardTitle className="text-lg font-semibold text-foreground">Conversion Trend</CardTitle>
            <div className="flex items-center space-x-2">
              <button 
                className={`px-3 py-1 text-sm rounded-lg transition-colors ${
                  conversionPeriod === 'monthly' 
                    ? 'bg-primary text-primary-foreground' 
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                }`}
                onClick={() => handleConversionPeriodChange('monthly')}
                data-testid="button-monthly"
              >
                Monthly
              </button>
              <button 
                className={`px-3 py-1 text-sm rounded-lg transition-colors ${
                  conversionPeriod === 'weekly' 
                    ? 'bg-primary text-primary-foreground' 
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                }`}
                onClick={() => handleConversionPeriodChange('weekly')}
                data-testid="button-weekly"
              >
                Weekly
              </button>
              <button 
                className={`px-3 py-1 text-sm rounded-lg transition-colors ${
                  conversionPeriod === 'daily' 
                    ? 'bg-primary text-primary-foreground' 
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                }`}
                onClick={() => handleConversionPeriodChange('daily')}
                data-testid="button-daily"
              >
                Daily
              </button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="h-64" data-testid="chart-conversion">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={conversionData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis 
                    dataKey="date" 
                    tick={{ fontSize: 12 }}
                    tickFormatter={(value) => {
                      const date = new Date(value);
                      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                    }}
                  />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip 
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-background p-3 border border-border rounded-lg shadow-lg">
                            <p className="text-foreground font-medium">
                              {new Date(label).toLocaleDateString('en-US', { 
                                year: 'numeric', 
                                month: 'long', 
                                day: 'numeric' 
                              })}
                            </p>
                            <p className="text-primary">
                              Conversions: {payload[0].value}
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="count" 
                    stroke="#10b981" 
                    strokeWidth={3}
                    dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, stroke: '#10b981', strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
