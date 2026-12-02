import { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line,
} from 'recharts';
import {
  Terminal,
  TrendingUp,
  MonitorSmartphone,
  DollarSign,
  Users,
  Wrench,
} from 'lucide-react';
import { clientsService } from '../clients/clientsService';
import { devicesService } from '../devices/devicesService';
import { servicesService } from '../services/servicesService';
import { updatesService } from '../updates/updatesService';
import type { Client, Device, Service } from '../../types';

interface ServiceChartItem {
  name: string;
  servicios: number;
}

interface DeviceChartItem {
  name: string;
  value: number;
}

export function StatsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);
  const [services, setServices] = useState<Service[]>([]);

  const [serviceData, setServiceData] = useState<ServiceChartItem[]>([]);
  const [deviceData, setDeviceData] = useState<DeviceChartItem[]>([]);
  const [monthlyData, setMonthlyData] = useState<ServiceChartItem[]>([]);
  const [totalIncome, setTotalIncome] = useState(0);

  useEffect(() => {
    const loadData = async () => {
      const [c, d, s, u] = await Promise.all([
        clientsService.list(),
        devicesService.list(),
        servicesService.list(),
        updatesService.list(),
      ]);

      setClients(c);
      setDevices(d);
      setServices(s);

      const income = u.reduce((sum, item) => sum + (item.cost || 0), 0);
      setTotalIncome(income);

      const deviceCounts: Record<string, number> = {
        PC: 0,
        Laptop: 0,
        Celular: 0,
        Tablet: 0,
      };
      d.forEach((dev) => {
        if (deviceCounts[dev.type] !== undefined) deviceCounts[dev.type]++;
      });
      setDeviceData([
        { name: 'PC Escritorio', value: deviceCounts.PC },
        { name: 'Laptops', value: deviceCounts.Laptop },
        { name: 'Celulares', value: deviceCounts.Celular },
        { name: 'Tablets', value: deviceCounts.Tablet },
      ]);

      const serviceCounts: Record<string, number> = {
        instalacion_so: 0,
        actualizacion_hardware: 0,
        actualizacion_software: 0,
        limpieza: 0,
      };
      s.forEach((ser) => {
        if (serviceCounts[ser.type] !== undefined) serviceCounts[ser.type]++;
      });
      setServiceData([
        { name: 'Instalación SO', servicios: serviceCounts.instalacion_so },
        { name: 'Hardware', servicios: serviceCounts.actualizacion_hardware },
        { name: 'Software', servicios: serviceCounts.actualizacion_software },
        { name: 'Limpieza', servicios: serviceCounts.limpieza },
      ]);

      const monthlyCounts: Record<string, number> = {};
      const months = [
        'Ene',
        'Feb',
        'Mar',
        'Abr',
        'May',
        'Jun',
        'Jul',
        'Ago',
        'Sep',
        'Oct',
        'Nov',
        'Dic',
      ];

      const today = new Date();
      for (let i = 5; i >= 0; i--) {
        const dt = new Date(today.getFullYear(), today.getMonth() - i, 1);
        const monthName = months[dt.getMonth()];
        monthlyCounts[monthName] = 0;
      }

      s.forEach((ser) => {
        const dt = new Date(ser.date);
        const monthName = months[dt.getMonth()];
        if (monthlyCounts[monthName] !== undefined) {
          monthlyCounts[monthName]++;
        }
      });

      const monthlyArray = Object.keys(monthlyCounts).map((month) => ({
        name: month,
        servicios: monthlyCounts[month],
      }));
      setMonthlyData(monthlyArray);
    };

    loadData();
    window.addEventListener('revtek-data-changed', loadData);
    return () => window.removeEventListener('revtek-data-changed', loadData);
  }, []);

  const COLORS = ['#00ff9d', '#00b8ff', '#ff0055', '#ffcc00'];

  return (
    <div className="space-y-4 sm:space-y-6 min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-white truncate">
            Estadísticas del Taller
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            // Visualización completa del rendimiento del negocio.
          </p>
        </div>
      </div>

      {/* --- TARJETAS KPI --- */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-[#121212] border border-[#2a2a2a] p-4 rounded-md flex items-center gap-3.5 sm:gap-4 min-w-0">
          <div className="p-2.5 bg-[#1a1a1a] rounded text-[#00ff9d] border border-[#2a2a2a] shrink-0">
            <Users size={20} />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs text-slate-400 uppercase tracking-wider truncate">
              Clientes
            </p>
            <p className="text-xl sm:text-2xl font-bold text-slate-200 truncate">
              {clients.length}
            </p>
          </div>
        </div>
        <div className="bg-[#121212] border border-[#2a2a2a] p-4 rounded-md flex items-center gap-3.5 sm:gap-4 min-w-0">
          <div className="p-2.5 bg-[#1a1a1a] rounded text-[#00b8ff] border border-[#2a2a2a] shrink-0">
            <MonitorSmartphone size={20} />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs text-slate-400 uppercase tracking-wider truncate">
              Equipos
            </p>
            <p className="text-xl sm:text-2xl font-bold text-slate-200 truncate">
              {devices.length}
            </p>
          </div>
        </div>
        <div className="bg-[#121212] border border-[#2a2a2a] p-4 rounded-md flex items-center gap-3.5 sm:gap-4 min-w-0">
          <div className="p-2.5 bg-[#1a1a1a] rounded text-[#ff0055] border border-[#2a2a2a] shrink-0">
            <Wrench size={20} />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs text-slate-400 uppercase tracking-wider truncate">
              Servicios
            </p>
            <p className="text-xl sm:text-2xl font-bold text-slate-200 truncate">
              {services.length}
            </p>
          </div>
        </div>
        <div className="bg-[#121212] border border-[#2a2a2a] p-4 rounded-md flex items-center gap-3.5 sm:gap-4 min-w-0">
          <div className="p-2.5 bg-[#1a1a1a] rounded text-[#ffcc00] border border-[#2a2a2a] shrink-0">
            <DollarSign size={20} />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs text-slate-400 uppercase tracking-wider truncate">
              Ingresos Totales
            </p>
            <p className="text-xl sm:text-2xl font-bold text-slate-200 truncate">
              Bs. {totalIncome}
            </p>
          </div>
        </div>
      </div>

      <div className="border border-[#2a2a2a] bg-[#121212] p-3.5 sm:p-4 rounded-md min-w-0">
        <div className="flex items-center gap-2 text-[#00ff9d] mb-1.5">
          <Terminal size={16} className="shrink-0" />{' '}
          <span className="font-bold truncate">analytics.sh</span>
        </div>
        <p className="text-slate-400 text-xs">
          // Datos generados en tiempo real a partir de la actividad del taller.
        </p>
      </div>

      {/* --- FILA 1: GRÁFICOS --- */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6">
        <div className="bg-[#121212] p-4 sm:p-6 rounded-md border border-[#2a2a2a] min-w-0">
          <h2 className="text-xs sm:text-sm font-bold text-[#00ff9d] mb-4 sm:mb-6 flex items-center gap-2">
            <TrendingUp size={16} className="shrink-0" />{' '}
            <span className="truncate">Servicios por Tipo</span>
          </h2>
          <div className="h-60 sm:h-72 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={serviceData}
                margin={{ top: 10, right: 8, left: -22, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#2a2a2a"
                />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 10, fill: '#94a3b8' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: '#94a3b8' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#1a1a1a' }}
                  contentStyle={{
                    backgroundColor: '#121212',
                    borderColor: '#2a2a2a',
                    color: '#00ff9d',
                    fontSize: '12px',
                  }}
                />
                <Bar
                  dataKey="servicios"
                  fill="#00ff9d"
                  radius={[2, 2, 0, 0]}
                  barSize={32}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#121212] p-4 sm:p-6 rounded-md border border-[#2a2a2a] min-w-0">
          <h2 className="text-xs sm:text-sm font-bold text-[#00b8ff] mb-4 sm:mb-6 flex items-center gap-2">
            <MonitorSmartphone size={16} className="shrink-0" />{' '}
            <span className="truncate">Equipos Atendidos</span>
          </h2>
          <div className="h-64 sm:h-72 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={deviceData}
                  cx="50%"
                  cy="46%"
                  innerRadius="42%"
                  outerRadius="72%"
                  paddingAngle={4}
                  dataKey="value"
                  stroke="#0a0a0a"
                >
                  {deviceData.map((_entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#121212',
                    borderColor: '#2a2a2a',
                    color: '#00b8ff',
                    fontSize: '12px',
                  }}
                />
                <Legend
                  verticalAlign="bottom"
                  height={40}
                  iconType="circle"
                  wrapperStyle={{ fontSize: '11px' }}
                  formatter={(value) => (
                    <span style={{ color: '#94a3b8' }}>{value}</span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* --- FILA 2: TENDENCIA --- */}
      <div className="bg-[#121212] p-4 sm:p-6 rounded-md border border-[#2a2a2a] min-w-0">
        <h2 className="text-xs sm:text-sm font-bold text-[#ffcc00] mb-4 sm:mb-6 flex items-center gap-2">
          <TrendingUp size={16} className="shrink-0" />{' '}
          <span className="truncate">
            Tendencia de Servicios (Últimos 6 meses)
          </span>
        </h2>
        <div className="h-60 sm:h-72 w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={monthlyData}
              margin={{ top: 10, right: 12, left: -22, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#2a2a2a"
              />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 10, fill: '#94a3b8' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 10, fill: '#94a3b8' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#121212',
                  borderColor: '#2a2a2a',
                  color: '#ffcc00',
                  fontSize: '12px',
                }}
              />
              <Line
                type="monotone"
                dataKey="servicios"
                stroke="#ffcc00"
                strokeWidth={3}
                dot={{ r: 4, fill: '#ffcc00' }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}