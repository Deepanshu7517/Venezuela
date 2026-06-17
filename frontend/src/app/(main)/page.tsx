"use client";

import { useEffect, useState, useMemo } from "react";
import axios from "axios";
import { format, subHours, subDays, subMonths, isAfter, isBefore } from "date-fns";
import { Calendar as CalendarIcon, Download } from "lucide-react";
import { DateRange } from "react-day-picker";
import { cn } from "@/lib/utils";
import { API_ENDPOINTS } from "@/lib/api";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend } from "recharts";

export default function Dashboard() {
  const data = useSelector((state: RootState) => state.telemetry.data);
  const loading = useSelector((state: RootState) => state.telemetry.loading);
  
  // Filters state
  const [date, setDate] = useState<DateRange | undefined>({
    from: subDays(new Date(), 7),
    to: new Date(),
  });
  const [timeframe, setTimeframe] = useState<string>("7d");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMetric, setSelectedMetric] = useState("ALL");

  const allSensors = useMemo(() => {
    if (data.length === 0) return [];
    const keys = new Set<string>();
    data.forEach(item => {
      Object.keys(item).forEach(k => {
        if (!['_id', '__v', 'date', 'time', 'createdAt', 'updatedAt'].includes(k)) {
          keys.add(k);
        }
      });
    });
    return Array.from(keys);
  }, [data]);

  const handleTimeframeChange = (val: string | null) => {
    if (!val) return;
    setTimeframe(val);
    const now = new Date();
    if (val === "24h") {
      setDate({ from: subHours(now, 24), to: now });
    } else if (val === "7d") {
      setDate({ from: subDays(now, 7), to: now });
    } else if (val === "30d") {
      setDate({ from: subMonths(now, 1), to: now });
    }
  };

  const handleDownload = () => {
    window.open(API_ENDPOINTS.mongodbDownload, "_blank");
  };

  // Filter Data
  const filteredData = useMemo(() => {
    return data.filter((item) => {
      // Date filter
      const itemDate = new Date(item.date);
      let dateMatch = true;
      if (date?.from && date?.to) {
        dateMatch = isAfter(itemDate, date.from) && isBefore(itemDate, date.to);
      }

      // Search filter (example: search by time or exact values)
      let searchMatch = true;
      if (searchQuery) {
        if (selectedMetric === "ALL") {
          searchMatch = item.time.includes(searchQuery) || allSensors.some(s => String(item[s] || "").includes(searchQuery));
        } else {
          searchMatch = 
            item.time.includes(searchQuery) || 
            String(item[selectedMetric] || "").includes(searchQuery);
        }
      }

      return dateMatch && searchMatch;
    });
  }, [data, date, searchQuery, selectedMetric, allSensors]);

  // Ensure chart data has numeric types for Recharts
  const chartData = useMemo(() => {
    return filteredData.map(item => {
      const formatted: any = { ...item };
      allSensors.forEach(sensor => {
        if (formatted[sensor] !== undefined && formatted[sensor] !== null) {
          formatted[sensor] = Number(formatted[sensor]);
        }
      });
      return formatted;
    });
  }, [filteredData, allSensors]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white border border-slate-200 p-3 rounded shadow-lg z-50">
          <p className="font-bold mb-2 text-slate-800 border-b pb-1">{label}</p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-1">
            {payload.map((entry: any, index: number) => (
              <div key={index} className="flex items-center text-xs">
                <span className="w-2 h-2 rounded-full mr-2 flex-shrink-0" style={{ backgroundColor: entry.color }}></span>
                <span className="text-slate-600 mr-1 truncate" title={entry.name}>{entry.name}:</span>
                <span className="font-mono font-bold text-slate-900">{entry.value}</span>
              </div>
            ))}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-2 sm:space-y-0">
        <h2 className="text-3xl font-bold tracking-tight">Telemetry Dashboard</h2>
        <div className="flex items-center space-x-2">
          <Button onClick={handleDownload} variant="outline" size="sm">
            <Download className="mr-2 h-4 w-4" />
            Export Excel
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Filters Section */}
        <Card className="col-span-4 shadow-sm border-gray-200">
          <CardHeader className="py-4">
            <CardTitle className="text-lg">Filters</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center gap-4">
            {/* Quick Timeframes */}
            <Select value={timeframe} onValueChange={handleTimeframeChange}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Select timeframe" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="24h">Last 24 Hours</SelectItem>
                <SelectItem value="7d">Last 7 Days</SelectItem>
                <SelectItem value="30d">Last 30 Days</SelectItem>
              </SelectContent>
            </Select>

            <Popover>
              <PopoverTrigger
                id="date"
                className={cn(
                  "flex items-center w-[300px] justify-start text-left font-normal border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 px-4 py-2 rounded-md text-sm shadow-sm",
                  !date && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {date?.from ? (
                  date.to ? (
                    <>
                      {format(date.from, "LLL dd, y")} -{" "}
                      {format(date.to, "LLL dd, y")}
                    </>
                  ) : (
                    format(date.from, "LLL dd, y")
                  )
                ) : (
                  <span>Pick a date</span>
                )}
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="range"
                  defaultMonth={date?.from}
                  selected={date}
                  onSelect={setDate}
                  numberOfMonths={2}
                />
              </PopoverContent>
            </Popover>

            {/* Metric Selector for Search/Chart */}
            <Select value={selectedMetric} onValueChange={(val) => val && setSelectedMetric(val)}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Select Metric" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Sensors</SelectItem>
                {allSensors.map(sensor => (
                  <SelectItem key={sensor} value={sensor}>{sensor}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Search */}
            <Input 
              placeholder="Search values or time..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="max-w-xs"
            />
          </CardContent>
        </Card>

        {/* Chart Section */}
        <Card className="col-span-4 shadow-sm border-gray-200">
          <CardHeader>
            <CardTitle>{selectedMetric} Trend</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
            <div className="w-full" style={{ minHeight: "450px" }}>
              <ResponsiveContainer width="100%" height={450}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#888" opacity={0.2} />
                  <XAxis dataKey="time" tickLine={false} axisLine={false} tickMargin={8} minTickGap={32} />
                  <YAxis tickLine={false} axisLine={false} tickMargin={8} />
                  <RechartsTooltip content={<CustomTooltip />} cursor={{ stroke: '#94a3b8', strokeWidth: 1 }} />
                  <Legend wrapperStyle={{ paddingTop: '20px' }} />
                  {selectedMetric === "ALL" ? (
                    allSensors.map((sensor, i) => (
                      <Line 
                        key={sensor}
                        type="monotone" 
                        dataKey={sensor} 
                        stroke={`hsl(${i * 137.5 % 360}, 70%, 45%)`} 
                        strokeWidth={2}
                        dot={false}
                        isAnimationActive={false}
                      />
                    ))
                  ) : (
                    <Line 
                      type="monotone" 
                      dataKey={selectedMetric} 
                      stroke="#2563eb" 
                      strokeWidth={2}
                      dot={false}
                      isAnimationActive={false}
                    />
                  )}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Data Table */}
        <Card className="col-span-4 shadow-sm border-gray-200">
          <CardHeader>
            <CardTitle>Telemetry Data ({filteredData.length} records)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border border-gray-200 h-[400px] overflow-auto bg-card relative shadow-inner">
              <Table className="min-w-max">
                <TableHeader className="sticky top-0 bg-slate-100 z-10 shadow-sm">
                  <TableRow>
                    <TableHead className="bg-slate-100 font-bold">Date</TableHead>
                    <TableHead className="bg-slate-100 font-bold">Time</TableHead>
                    {filteredData.length > 0 && allSensors.map(key => (
                        <TableHead key={key} className="bg-slate-100 font-bold whitespace-nowrap">{key}</TableHead>
                      ))
                    }
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading && filteredData.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={allSensors.length + 2} className="text-center py-10 text-slate-500">Loading data...</TableCell>
                    </TableRow>
                  ) : filteredData.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={allSensors.length + 2} className="text-center py-10 text-slate-500">No results found.</TableCell>
                    </TableRow>
                  ) : (
                    filteredData.map((row, idx) => {
                      return (
                        <TableRow key={idx} className="hover:bg-slate-50/50">
                          <TableCell className="whitespace-nowrap font-medium">{format(new Date(row.date), "yyyy-MM-dd")}</TableCell>
                          <TableCell className="whitespace-nowrap font-medium text-slate-500">{row.time}</TableCell>
                          {allSensors.map(key => (
                            <TableCell key={key} className="whitespace-nowrap font-mono">{row[key] !== null && row[key] !== undefined ? Number(row[key]).toFixed(2) : "-"}</TableCell>
                          ))}
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
