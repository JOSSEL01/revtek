import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  MonitorSmartphone,
  Wrench,
  Clock,
  Laptop,
  Smartphone,
  Terminal,
} from 'lucide-react';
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
} from 'recharts';
import { clientsService } from '../clients/clientsService';
import { devicesService } from '../devices/devicesService';
import { servicesService } from '../services/servicesService';

interface PieDatum {
  name: string;
  value: number;
}

interface BarDatum {
  name: string;
  cantidad: number;
}

export function DashboardPage() {
  const [stats, setStats] = useState({ clients: 0, devices: 0, services: 0 });
  const [dataPie, setDataPie] = useState<PieDatum[]>([]);
  const [dataBar, setDataBar] = useState<BarDatum[]>([]);

  const navigate = useNavigate();

  const loadStats = async () => {
    try {
      const [clients, devices, services] = await Promise.all([
        clientsService.list(),
        devicesService.list(),
        servicesService.list(),
      ]);

      setStats({
        clients: clients.length,
        devices: devices.length,
        services: services.length,
      });

      const deviceCounts: Record<string, number> = {
        PC: 0,
        Laptop: 0,
        Celular: 0,
        Tablet: 0,
      };
      devices.forEach((d) => {
        if (deviceCounts[d.type] !== undefined) deviceCounts[d.type]++;
      });
      setDataPie([
        { name: 'PC', value: deviceCounts.PC },
        { name: 'Laptop', value: deviceCounts.Laptop },
        { name: 'Celular', value: deviceCounts.Celular },
        { name: 'Tablet', value: deviceCounts.Tablet },
      ]);

      const serviceCounts: Record<string, number> = {
        instalacion_so: 0,
        actualizacion_hardware: 0,
        actualizacion_software: 0,
        limpieza: 0,
      };
      services.forEach((s) => {
        if (serviceCounts[s.type] !== undefined) serviceCounts[s.type]++;
      });
      setDataBar([
        { name: 'SO', cantidad: serviceCounts.instalacion_so },
        { name: 'HW', cantidad: serviceCounts.actualizacion_hardware },
        { name: 'SW', cantidad: serviceCounts.actualizacion_software },
        { name: 'Limp', cantidad: serviceCounts.limpieza },
      ]);
    } catch (error) {
      console.error('Error al cargar stats', error);
    }
  };

  useEffect(() => {
    loadStats();
    window.addEventListener('revtek-data-changed', loadStats);
    return () => {
      window.removeEventListener('revtek-data-changed', loadStats);
    };
  }, []);

  const COLORS = ['#00ff9d', '#00b8ff', '#ff0055', '#ffcc00'];

  const cards = [
    { label: 'CLIENTES', value: stats.clients.toString(), icon: Users },
    {
      label: 'EQUIPOS',
      value: stats.devices.toString(),
      icon: MonitorSmartphone,
    },
    { label: 'SERVICIOS', value: stats.services.toString(), icon: Wrench },
    { label: 'TIEMPO', value: '2d', icon: Clock },
  ];

  return (
    <div className="space-y-4 sm:space-y-6 min-w-0">
      <div className="border border-[#2a2a2a] bg-[#121212] p-3.5 sm:p-4 rounded-md min-w-0">
        <div className="flex items-center gap-2 text-[#00ff9d] mb-1.5">
          <Terminal size={16} className="shrink-0" />{' '}
          <span className="font-bold truncate">system.status</span>
        </div>
        <p className="text-slate-400 text-xs">
          // Resumen general de la actividad en el taller Revtek.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {cards.map((stat, i) => (
          <div
            key={i}
            className="bg-[#121212] border border-[#2a2a2a] p-4 rounded-md flex items-center gap-3.5 sm:gap-4 hover:border-[#00ff9d]/50 transition-colors min-w-0"
          >
            <div className="p-2.5 rounded bg-[#1a1a1a] border border-[#2a2a2a] text-[#00ff9d] shrink-0">
              <stat.icon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] sm:text-xs text-slate-400 uppercase tracking-wider truncate">
                {stat.label}
              </p>
              <p className="text-xl sm:text-2xl font-bold text-slate-200 mt-0.5 truncate">
                {stat.value}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6">
        <div className="bg-[#121212] p-4 sm:p-5 rounded-md border border-[#2a2a2a] min-w-0">
          <h3 className="text-xs sm:text-sm font-bold text-[#00ff9d] mb-4 flex items-center gap-2">
            <span className="text-slate-500">$</span> cat servicios.log
          </h3>
          <div className="h-56 sm:h-64 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={dataBar}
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
                  dataKey="cantidad"
                  fill="#00ff9d"
                  radius={[2, 2, 0, 0]}
                  barSize={28}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#121212] p-4 sm:p-5 rounded-md border border-[#2a2a2a] min-w-0">
          <h3 className="text-xs sm:text-sm font-bold text-[#00b8ff] mb-4 flex items-center gap-2">
            <span className="text-slate-500">$</span> ls /devices
          </h3>
          <div className="min-h-64 flex flex-col sm:flex-row items-center justify-center gap-4">
            <div className="h-48 sm:h-64 w-full sm:w-1/2 min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={dataPie}
                    cx="50%"
                    cy="50%"
                    innerRadius="45%"
                    outerRadius="78%"
                    paddingAngle={2}
                    dataKey="value"
                    stroke="#0a0a0a"
                  >
                    {dataPie.map((_entry, index) => (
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
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-1 gap-2 w-full sm:w-auto sm:pr-2">
              {dataPie.map((item, index) => (
                <div
                  key={item.name}
                  className="flex items-center gap-2 text-xs text-slate-300"
                >
                  <span
                    className="w-2.5 h-2.5 rounded-sm shrink-0"
                    style={{ backgroundColor: COLORS[index] }}
                  ></span>
                  <span className="truncate">
                    {item.name}: <strong>{item.value}</strong>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-[#121212] p-4 sm:p-5 rounded-md border border-[#2a2a2a] min-w-0">
        <h3 className="text-xs sm:text-sm font-bold text-slate-300 mb-4">
          // ejecutar_comando
        </h3>
        <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => navigate('/app/clientes')}
            className="p-3.5 min-h-[82px] bg-[#1a1a1a] border border-[#2a2a2a] rounded-md hover:border-[#00ff9d] hover:text-[#00ff9d] transition-colors text-center group flex flex-col items-center justify-center gap-2 min-w-0"
          >
            <Users
              size={20}
              className="text-slate-400 group-hover:text-[#00ff9d] shrink-0"
            />
            <span className="text-xs text-slate-300 group-hover:text-[#00ff9d] truncate max-w-full">
              new_client.sh
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/app/equipos')}
            className="p-3.5 min-h-[82px] bg-[#1a1a1a] border border-[#2a2a2a] rounded-md hover:border-[#00b8ff] hover:text-[#00b8ff] transition-colors text-center group flex flex-col items-center justify-center gap-2 min-w-0"
          >
            <Laptop
              size={20}
              className="text-slate-400 group-hover:text-[#00b8ff] shrink-0"
            />
            <span className="text-xs text-slate-300 group-hover:text-[#00b8ff] truncate max-w-full">
              add_device.sh
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/app/servicios')}
            className="p-3.5 min-h-[82px] bg-[#1a1a1a] border border-[#2a2a2a] rounded-md hover:border-[#ff0055] hover:text-[#ff0055] transition-colors text-center group flex flex-col items-center justify-center gap-2 min-w-0"
          >
            <Wrench
              size={20}
              className="text-slate-400 group-hover:text-[#ff0055] shrink-0"
            />
            <span className="text-xs text-slate-300 group-hover:text-[#ff0055] truncate max-w-full">
              new_service.sh
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/app/equipos')}
            className="p-3.5 min-h-[82px] bg-[#1a1a1a] border border-[#2a2a2a] rounded-md hover:border-[#ffcc00] hover:text-[#ffcc00] transition-colors text-center group flex flex-col items-center justify-center gap-2 min-w-0"
          >
            <Smartphone
              size={20}
              className="text-slate-400 group-hover:text-[#ffcc00] shrink-0"
            />
            <span className="text-xs text-slate-300 group-hover:text-[#ffcc00] truncate max-w-full">
              add_mobile.sh
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}