import { useEffect, useState } from "react";
import { Card, Statistic, Row, Col, Select, Table, Divider, Space } from "antd";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import adminOrderService from "../../api/admin/adminOrderService";
import adminUserService from "../../api/admin/adminUserService";
import dayjs from "dayjs";

const { Option } = Select;
const COLORS = ["#1890ff", "#82ca9d", "#ffc658", "#ff7f50", "#8884d8", "#ff7300", "#a4de6c"];

const AdminDashboardPage = () => {
  // KPI
  const [summary, setSummary] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    totalProfit: 0,
    totalCost: 0,
    totalCanceled: 0,
    totalCompleted: 0,
  });

  // Orders: Transactions
  const [dailyData, setDailyData] = useState([]);
  const [weeklyData, setWeeklyData] = useState([]);
  const [statusRatio, setStatusRatio] = useState([]);
  const [monthlyRevenue, setMonthlyRevenue] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [worstProducts, setWorstProducts] = useState([]);
  const [topProductsByProfit, setTopProductsByProfit] = useState([]);

  // Orders: Profit
  const [dailyProfitData, setDailyProfitData] = useState([]);
  const [weeklyProfitData, setWeeklyProfitData] = useState([]);
  const [monthlyProfitData, setMonthlyProfitData] = useState([]);
  const [yearlyProfitData, setYearlyProfitData] = useState([]);

  // Users
  const [userData, setUserData] = useState([]);
  const [userMode, setUserMode] = useState("daily");

  // Chọn tháng/năm
  const [selectedMonth, setSelectedMonth] = useState(dayjs().month() + 1);
  const [selectedYear, setSelectedYear] = useState(dayjs().year());

  // Filter cho Top/Worst products
  const [topWorstYear, setTopWorstYear] = useState(dayjs().year());
  const [topWorstMonth, setTopWorstMonth] = useState(null); // null = toàn bộ năm

  // Load dữ liệu
  useEffect(() => {
    loadDailyData(selectedMonth, selectedYear);
    loadWeeklyData();
    loadStatusRatio();
    loadMonthlyRevenue(selectedYear);
    loadTopProducts();
    loadWorstProducts();
    loadDailyProfit(selectedMonth, selectedYear);
    loadWeeklyProfit();
    loadMonthlyProfit(selectedYear);
    loadYearlyProfit(5);
    loadTopProductsByProfit();
    adminOrderService.getSummary().then((res) => setSummary(res.data || res));
  }, [selectedMonth, selectedYear, topWorstMonth, topWorstYear]); // Thêm topWorstMonth và topWorstYear vào dependency

  useEffect(() => {
    loadUserData(userMode);
  }, [userMode, selectedMonth, selectedYear]);

  const loadDailyData = (month, year) => {
    adminOrderService.getDailyTransactions(month, year).then((res) => {
      const data = res.data || res;
      const formatted = Object.entries(data).map(([day, count]) => ({ day, count }));
      setDailyData(formatted);
    });
  };

  const loadWeeklyData = () => {
    adminOrderService.getWeeklyTransactions().then((res) => {
      const data = res.data || res;
      const formatted = Object.entries(data).map(([day, count]) => ({ day, count }));
      setWeeklyData(formatted);
    });
  };

  const loadStatusRatio = () => {
    adminOrderService.getOrderStatusRatio().then((res) => {
      const data = res.data || res;
      const formatted = Object.entries(data).map(([status, value]) => ({ name: status, value }));
      setStatusRatio(formatted);
    });
  };

  const loadMonthlyRevenue = (year) => {
    adminOrderService.getMonthlyRevenue(year).then((res) => {
      const data = res.data || res;
      const formatted = Object.entries(data).map(([month, revenue]) => ({ month: `Th${month}`, revenue }));
      setMonthlyRevenue(formatted);
    });
  };

  const loadTopProducts = () => {
    adminOrderService
      .getTopProducts(10, topWorstYear, topWorstMonth)
      .then((res) => {
        const data = res.data || res;
        console.log('Top products data:', data);
        setTopProducts(Array.isArray(data) ? data : []);
      });
  };

  const loadWorstProducts = () => {
    adminOrderService
      .getWorstProducts(10, topWorstYear, topWorstMonth)
      .then((res) => {
        const data = res.data || res;
        console.log('Worst products data:', data);
        setWorstProducts(Array.isArray(data) ? data : []);
      });
  };

  const loadDailyProfit = (month, year) => {
    adminOrderService.getDailyProfit(month, year).then((res) => {
      const data = res.data || res;
      const formatted = Object.entries(data).map(([day, profit]) => ({ day, profit: Number(profit) }));
      setDailyProfitData(formatted);
    });
  };

  const loadWeeklyProfit = () => {
    adminOrderService.getWeeklyProfit().then((res) => {
      const data = res.data || res;
      const formatted = Object.entries(data).map(([day, profit]) => ({ day, profit: Number(profit) }));
      setWeeklyProfitData(formatted);
    });
  };

  const loadMonthlyProfit = (year) => {
    adminOrderService.getMonthlyProfit(year).then((res) => {
      const data = res.data || res;
      const formatted = Object.entries(data).map(([month, profit]) => ({ month: `Th${month}`, profit: Number(profit) }));
      setMonthlyProfitData(formatted);
    });
  };

  const loadYearlyProfit = (yearsBack = 5) => {
    adminOrderService.getYearlyProfit(yearsBack).then((res) => {
      const data = res.data || res;
      const formatted = Object.entries(data).map(([year, profit]) => ({ year, profit: Number(profit) }));
      setYearlyProfitData(formatted);
    });
  };

  const loadTopProductsByProfit = () => {
    adminOrderService.getTopProductsByProfit(5).then((res) => {
      const data = res.data || res;
      console.log('Top products by profit data:', data);
      setTopProductsByProfit(Array.isArray(data) ? data : []);
    });
  };

  const loadUserData = (mode) => {
    if (mode === "daily") {
      adminUserService.getDailyNewUsers(selectedMonth, selectedYear).then((res) => {
        const data = res.data || res;
        const formatted = Object.entries(data).map(([day, count]) => ({ label: day, count }));
        setUserData(formatted);
      });
    } else if (mode === "monthly") {
      adminUserService.getMonthlyNewUsers(selectedYear).then((res) => {
        const data = res.data || res;
        const formatted = Object.entries(data).map(([month, count]) => ({ label: `Th${month}`, count }));
        setUserData(formatted);
      });
    } else {
      adminUserService.getYearlyNewUsers().then((res) => {
        const data = res.data || res;
        const formatted = Object.entries(data).map(([year, count]) => ({ label: year, count }));
        setUserData(formatted);
      });
    }
  };

  // Columns cho bảng sản phẩm
  const topProductsColumns = [
    {
      title: "STT",
      key: "index",
      width: 60,
      align: "center",
      render: (text, record, index) => (
        <div className="flex items-center justify-center">
          {index === 0 && <span className="text-2xl">🥇</span>}
          {index === 1 && <span className="text-2xl">🥈</span>}
          {index === 2 && <span className="text-2xl">🥉</span>}
          {index > 2 && (
            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
              <span className="text-blue-600 font-bold">{index + 1}</span>
            </div>
          )}
        </div>
      )
    },
    {
      title: "Ảnh",
      dataIndex: "image",
      key: "image",
      width: 80,
      render: (img, record) => (
        <div className="flex items-center justify-center">
          <img 
            src={img || "https://via.placeholder.com/50"} 
            alt={record.productName || "Sản phẩm"}
            style={{ 
              width: 50, 
              height: 50, 
              objectFit: "cover", 
              borderRadius: 8,
              border: "2px solid #f0f0f0"
            }} 
          />
        </div>
      )
    },
    {
      title: "Sản phẩm",
      key: "productInfo",
      render: (record) => (
        <div>
          <div className="font-semibold text-gray-800">{record.productName}</div>
          <div className="text-gray-500 text-sm">Mã: #{record.productId}</div>
        </div>
      )
    },
    {
      title: "Đã bán",
      dataIndex: "totalSold",
      key: "totalSold",
      width: 100,
      align: "center",
      render: (val) => (
        <div className="bg-blue-50 px-3 py-2 rounded-lg">
          <span className="text-blue-600 font-bold text-lg">{(val || 0).toLocaleString()}</span>
        </div>
      )
    }
  ];

  const worstProductsColumns = [
    {
      title: "STT",
      key: "index",
      width: 60,
      align: "center",
      render: (text, record, index) => (
        <div className="flex items-center justify-center">
          {index === 0 && <span className="text-2xl text-red-500">⚠️</span>}
          {index > 0 && (
            <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center">
              <span className="text-red-600 font-bold">{index + 1}</span>
            </div>
          )}
        </div>
      )
    },
    {
      title: "Ảnh",
      dataIndex: "image",
      key: "image",
      width: 80,
      render: (img, record) => (
        <div className="flex items-center justify-center">
          <img 
            src={img || "https://via.placeholder.com/50"} 
            alt={record.productName || "Sản phẩm"}
            style={{ 
              width: 50, 
              height: 50, 
              objectFit: "cover", 
              borderRadius: 8,
              border: "2px solid #f0f0f0",
              opacity: record.totalSold === 0 ? 0.5 : 1
            }} 
          />
        </div>
      )
    },
    {
      title: "Sản phẩm",
      key: "productInfo",
      render: (record) => (
        <div>
          <div className="font-semibold text-gray-800">{record.productName}</div>
          <div className="text-gray-500 text-sm">Mã: #{record.productId}</div>
        </div>
      )
    },
    {
      title: "Đã bán",
      dataIndex: "totalSold",
      key: "totalSold",
      width: 100,
      align: "center",
      render: (val) => (
        <div className={`px-3 py-2 rounded-lg ${val === 0 ? 'bg-red-50' : 'bg-orange-50'}`}>
          <span className={`font-bold text-lg ${val === 0 ? 'text-red-600' : 'text-orange-600'}`}>
            {(val || 0).toLocaleString()}
          </span>
        </div>
      )
    }
  ];

  const profitProductsColumns = [
    {
      title: "STT",
      key: "index",
      width: 60,
      align: "center",
      render: (text, record, index) => (
        <div className="flex items-center justify-center">
          {index === 0 && <span className="text-2xl">💎</span>}
          {index === 1 && <span className="text-2xl">💰</span>}
          {index === 2 && <span className="text-2xl">💵</span>}
          {index > 2 && (
            <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
              <span className="text-green-600 font-bold">{index + 1}</span>
            </div>
          )}
        </div>
      )
    },
    {
      title: "Ảnh",
      dataIndex: "image",
      key: "image",
      width: 80,
      render: (img, record) => (
        <div className="flex items-center justify-center">
          <img 
            src={img || "https://via.placeholder.com/50"} 
            alt={record.productName || "Sản phẩm"}
            style={{ 
              width: 50, 
              height: 50, 
              objectFit: "cover", 
              borderRadius: 8,
              border: "2px solid #f0f0f0"
            }} 
          />
        </div>
      )
    },
    {
      title: "Sản phẩm",
      key: "productInfo",
      render: (record) => (
        <div>
          <div className="font-semibold text-gray-800">{record.productName}</div>
          <div className="text-gray-500 text-sm">Mã: #{record.productId}</div>
        </div>
      )
    },
    {
      title: "Lợi nhuận",
      dataIndex: "totalProfit",
      key: "totalProfit",
      width: 120,
      align: "center",
      render: (val) => (
        <div className="bg-green-50 px-3 py-2 rounded-lg">
          <span className="text-green-600 font-bold text-lg">
            {Number(val || 0).toLocaleString("vi-VN")} ₫
          </span>
        </div>
      )
    }
  ];

  return (
    <div className="p-6 admin-dashboard-page bg-gradient-to-br from-blue-50 to-indigo-100 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <Space direction="vertical" size="large" style={{ display: 'flex', width: '100%' }}>
          <h1 className="text-3xl font-bold mb-2 text-gray-800">📊 Admin Dashboard</h1>
          <p className="text-gray-600">Tổng quan hiệu suất kinh doanh theo thời gian thực</p>

          {/* KPI Cards */}
          <Row gutter={[16, 16]}>
            <Col xs={24} sm={12} md={6} lg={6}>
              <Card className="shadow-lg hover:shadow-xl transition-shadow" bordered={false}>
                <Statistic
                  title={<span className="text-blue-600 font-semibold">Tổng đơn hàng</span>}
                  value={summary.totalOrders}
                  valueStyle={{ color: '#1890ff' }}
                  prefix={<span>📦</span>}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} md={6} lg={6}>
              <Card className="shadow-lg hover:shadow-xl transition-shadow" bordered={false}>
                <Statistic
                  title={<span className="text-green-600 font-semibold">Doanh thu</span>}
                  value={summary.totalRevenue}
                  precision={0}
                  suffix="₫"
                  valueStyle={{ color: '#52c41a' }}
                  formatter={(value) => value.toLocaleString("vi-VN")}
                  prefix={<span>💰</span>}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} md={6} lg={6}>
              <Card className="shadow-lg hover:shadow-xl transition-shadow" bordered={false}>
                <Statistic
                  title={<span className="text-yellow-600 font-semibold">Lợi nhuận</span>}
                  value={summary.totalProfit}
                  precision={0}
                  suffix="₫"
                  valueStyle={{ color: '#faad14' }}
                  formatter={(value) => value.toLocaleString("vi-VN")}
                  prefix={<span>📈</span>}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} md={6} lg={6}>
              <Card className="shadow-lg hover:shadow-xl transition-shadow" bordered={false}>
                <Statistic
                  title={<span className="text-red-600 font-semibold">Đơn hủy</span>}
                  value={summary.totalCanceled}
                  valueStyle={{ color: '#ff4d4f' }}
                  prefix={<span>❌</span>}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} md={6} lg={6}>
              <Card className="shadow-lg hover:shadow-xl transition-shadow" bordered={false}>
                <Statistic
                  title={<span className="text-purple-600 font-semibold">Hoàn thành</span>}
                  value={summary.totalCompleted}
                  valueStyle={{ color: '#722ed1' }}
                  prefix={<span>✅</span>}
                />
              </Card>
            </Col>
            {/* <Col xs={24} sm={12} md={6} lg={6}>
              <Card className="shadow-lg hover:shadow-xl transition-shadow" bordered={false}>
                <Statistic
                  title={<span className="text-indigo-600 font-semibold">Tổng chi phí</span>}
                  value={summary.totalCost}
                  precision={0}
                  suffix="₫"
                  valueStyle={{ color: '#722ed1' }}
                  formatter={(value) => value.toLocaleString("vi-VN")}
                  prefix={<span>💸</span>}
                />
              </Card>
            </Col> */}
          </Row>

          <Divider className="my-8" />

          {/* Charts Row 1: Daily Orders & Profit */}
          <Row gutter={24} className="mb-8">
            <Col xs={24} lg={12}>
              <Card
                title={
                  <Space>
                    <span className="text-blue-600">📈</span>
                    <span>Số đơn theo ngày</span>
                  </Space>
                }
                className="shadow-lg hover:shadow-xl transition-shadow"
                extra={
                  <div className="flex gap-2">
                    <Select value={selectedMonth} onChange={setSelectedMonth} style={{ width: 100 }}>
                      {Array.from({ length: 12 }, (_, i) => (
                        <Option key={i + 1} value={i + 1}>Th {i + 1}</Option>
                      ))}
                    </Select>
                    <Select value={selectedYear} onChange={setSelectedYear} style={{ width: 100 }}>
                      {Array.from({ length: 5 }, (_, i) => {
                        const year = dayjs().year() - i;
                        return <Option key={year} value={year}>{year}</Option>;
                      })}
                    </Select>
                  </div>
                }
              >
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={dailyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="day" stroke="#666" />
                    <YAxis stroke="#666" />
                    <Tooltip formatter={(value) => [`${value} đơn`, 'Số đơn']} />
                    <Line type="monotone" dataKey="count" stroke="#1890ff" strokeWidth={3} dot={{ fill: '#1890ff', strokeWidth: 2 }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </Card>
            </Col>
            <Col xs={24} lg={12}>
              <Card
                title={
                  <Space>
                    <span className="text-green-600">📊</span>
                    <span>Lợi nhuận theo ngày</span>
                  </Space>
                }
                className="shadow-lg hover:shadow-xl transition-shadow"
                extra={
                  <div className="flex gap-2">
                    <Select value={selectedMonth} onChange={setSelectedMonth} style={{ width: 100 }}>
                      {Array.from({ length: 12 }, (_, i) => (
                        <Option key={i + 1} value={i + 1}>Th {i + 1}</Option>
                      ))}
                    </Select>
                    <Select value={selectedYear} onChange={setSelectedYear} style={{ width: 100 }}>
                      {Array.from({ length: 5 }, (_, i) => {
                        const year = dayjs().year() - i;
                        return <Option key={year} value={year}>{year}</Option>;
                      })}
                    </Select>
                  </div>
                }
              >
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={dailyProfitData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="day" stroke="#666" />
                    <YAxis stroke="#666" unit="₫" />
                    <Tooltip formatter={(value) => [`${value.toLocaleString("vi-VN")} ₫`, 'Lợi nhuận']} />
                    <Line type="monotone" dataKey="profit" stroke="#52c41a" strokeWidth={3} dot={{ fill: '#52c41a', strokeWidth: 2 }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </Card>
            </Col>
          </Row>

          {/* Charts Row 2: Weekly Orders & Profit */}
          <Row gutter={24} className="mb-8">
            <Col xs={24} lg={12}>
              <Card
                title={
                  <Space>
                    <span className="text-blue-600">📊</span>
                    <span>Số đơn theo tuần (hiện tại)</span>
                  </Space>
                }
                className="shadow-lg hover:shadow-xl transition-shadow"
              >
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={weeklyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis 
                      dataKey="day" 
                      tickFormatter={(v) => ({1:"T2",2:"T3",3:"T4",4:"T5",5:"T6",6:"T7",7:"CN"}[v] || v)}
                      stroke="#666" 
                    />
                    <YAxis stroke="#666" />
                    <Tooltip 
                      labelFormatter={(label) => ({1:"Thứ 2",2:"Thứ 3",3:"Thứ 4",4:"Thứ 5",5:"Thứ 6",6:"Thứ 7",7:"Chủ Nhật"}[label] || label)}
                      formatter={(value) => [`${value} đơn`, 'Số đơn']}
                    />
                    <Bar dataKey="count" fill="#1890ff" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Card>
            </Col>
            <Col xs={24} lg={12}>
              <Card
                title={
                  <Space>
                    <span className="text-green-600">📈</span>
                    <span>Lợi nhuận theo tuần (hiện tại)</span>
                  </Space>
                }
                className="shadow-lg hover:shadow-xl transition-shadow"
              >
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={weeklyProfitData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis 
                      dataKey="day" 
                      tickFormatter={(v) => ({1:"T2",2:"T3",3:"T4",4:"T5",5:"T6",6:"T7",7:"CN"}[v] || v)}
                      stroke="#666" 
                    />
                    <YAxis stroke="#666" unit="₫" />
                    <Tooltip 
                      labelFormatter={(label) => ({1:"Thứ 2",2:"Thứ 3",3:"Thứ 4",4:"Thứ 5",5:"Thứ 6",6:"Thứ 7",7:"Chủ Nhật"}[label] || label)}
                      formatter={(value) => [`${value.toLocaleString("vi-VN")} ₫`, 'Lợi nhuận']}
                    />
                    <Bar dataKey="profit" fill="#52c41a" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Card>
            </Col>
          </Row>

          {/* Charts Row 3: Monthly Revenue & Profit */}
          <Row gutter={24} className="mb-8">
            <Col xs={24} lg={12}>
              <Card
                title={
                  <Space>
                    <span className="text-orange-600">💰</span>
                    <span>Doanh thu theo tháng</span>
                  </Space>
                }
                className="shadow-lg hover:shadow-xl transition-shadow"
              >
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={monthlyRevenue}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="month" stroke="#666" />
                    <YAxis stroke="#666" unit="₫" />
                    <Tooltip formatter={(value) => [`${value.toLocaleString("vi-VN")} ₫`, 'Doanh thu']} />
                    <Bar dataKey="revenue" fill="#ffc658" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Card>
            </Col>
            <Col xs={24} lg={12}>
              <Card
                title={
                  <Space>
                    <span className="text-purple-600">📈</span>
                    <span>Lợi nhuận theo tháng</span>
                  </Space>
                }
                className="shadow-lg hover:shadow-xl transition-shadow"
              >
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={monthlyProfitData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="month" stroke="#666" />
                    <YAxis stroke="#666" unit="₫" />
                    <Tooltip formatter={(value) => [`${value.toLocaleString("vi-VN")} ₫`, 'Lợi nhuận']} />
                    <Bar dataKey="profit" fill="#722ed1" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Card>
            </Col>
          </Row>

          {/* Charts Row 4: Yearly Profit & Status Ratio */}
          <Row gutter={24} className="mb-8">
            <Col xs={24} lg={12}>
              <Card
                title={
                  <Space>
                    <span className="text-indigo-600">📅</span>
                    <span>Lợi nhuận theo năm (5 năm gần nhất)</span>
                  </Space>
                }
                className="shadow-lg hover:shadow-xl transition-shadow"
              >
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={yearlyProfitData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="year" stroke="#666" />
                    <YAxis stroke="#666" unit="₫" />
                    <Tooltip formatter={(value) => [`${value.toLocaleString("vi-VN")} ₫`, 'Lợi nhuận']} />
                    <Line type="monotone" dataKey="profit" stroke="#722ed1" strokeWidth={3} dot={{ fill: '#722ed1', strokeWidth: 2 }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </Card>
            </Col>
            <Col xs={24} lg={12}>
              <Card
                title={
                  <Space>
                    <span className="text-pink-600">🟢</span>
                    <span>Tỷ lệ trạng thái đơn hàng</span>
                  </Space>
                }
                className="shadow-lg hover:shadow-xl transition-shadow"
              >
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={statusRatio}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      labelLine={false}
                    >
                      {statusRatio.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </Card>
            </Col>
          </Row>

          {/* TOP BÁN NHIỀU NHẤT - HÀNG RIÊNG */}
          <Card
            title={
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center">
                  <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center mr-3">
                    <span className="text-blue-600 text-xl">🔥</span>
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-800">Top sản phẩm bán chạy</h2>
                    <p className="text-gray-500 text-sm">
                      {topWorstMonth 
                        ? `Tháng ${topWorstMonth}/${topWorstYear}` 
                        : `Năm ${topWorstYear}`
                      }
                    </p>
                  </div>
                </div>
                <Space>
                  <Select 
                    value={topWorstMonth} 
                    onChange={setTopWorstMonth} 
                    style={{ width: 100 }}
                    allowClear
                    placeholder="Chọn tháng"
                  >
                    {Array.from({ length: 12 }, (_, i) => (
                      <Option key={i + 1} value={i + 1}>Th {i + 1}</Option>
                    ))}
                  </Select>
                  <Select value={topWorstYear} onChange={setTopWorstYear} style={{ width: 100 }}>
                    {Array.from({ length: 6 }, (_, i) => {
                      const year = dayjs().year() - i;
                      return <Option key={year} value={year}>{year}</Option>;
                    })}
                  </Select>
                </Space>
              </div>
            }
            className="shadow-lg hover:shadow-xl transition-shadow mb-8"
          >
            <Row gutter={16}>
              <Col span={12}>
                <Table
                  dataSource={topProducts}
                  columns={topProductsColumns}
                  rowKey="productId"
                  pagination={false}
                  size="middle"
                  scroll={{ y: 320 }}
                />
              </Col>
              <Col span={12}>
                <ResponsiveContainer width="100%" height={320}>
                  <BarChart data={topProducts} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis type="number" hide />
                    <YAxis 
                      dataKey="productName" 
                      type="category" 
                      width={130} 
                      tick={{ fontSize: 12 }}
                      tickFormatter={(value) => value.length > 20 ? `${value.substring(0, 20)}...` : value}
                    />
                    <Tooltip 
                      formatter={(value) => [`${Number(value).toLocaleString()} cái`, 'Đã bán']}
                      labelFormatter={(label) => `Sản phẩm: ${label}`}
                    />
                    <Bar 
                      dataKey="totalSold" 
                      fill="#1890ff" 
                      radius={[0, 4, 4, 0]}
                      animationDuration={1500}
                    >
                      {topProducts.map((entry, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={index === 0 ? '#096dd9' : index === 1 ? '#1890ff' : index === 2 ? '#69c0ff' : '#91d5ff'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </Col>
            </Row>
          </Card>

          {/* TOP BÁN ÍT NHẤT - HÀNG RIÊNG */}
          <Card
            title={
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center">
                  <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center mr-3">
                    <span className="text-red-600 text-xl">📉</span>
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-800">Sản phẩm bán ít nhất</h2>
                    <p className="text-gray-500 text-sm">
                      {topWorstMonth 
                        ? `Tháng ${topWorstMonth}/${topWorstYear}` 
                        : `Năm ${topWorstYear}`
                      }
                    </p>
                  </div>
                </div>
                <Space>
                  <Select 
                    value={topWorstMonth} 
                    onChange={setTopWorstMonth} 
                    style={{ width: 100 }}
                    allowClear
                    placeholder="Chọn tháng"
                  >
                    {Array.from({ length: 12 }, (_, i) => (
                      <Option key={i + 1} value={i + 1}>Th {i + 1}</Option>
                    ))}
                  </Select>
                  <Select value={topWorstYear} onChange={setTopWorstYear} style={{ width: 100 }}>
                    {Array.from({ length: 6 }, (_, i) => {
                      const year = dayjs().year() - i;
                      return <Option key={year} value={year}>{year}</Option>;
                    })}
                  </Select>
                </Space>
              </div>
            }
            className="shadow-lg hover:shadow-xl transition-shadow mb-8"
          >
            <Row gutter={16}>
              <Col span={12}>
                <Table
                  dataSource={worstProducts}
                  columns={worstProductsColumns}
                  rowKey="productId"
                  pagination={false}
                  size="middle"
                  scroll={{ y: 320 }}
                />
              </Col>
              <Col span={12}>
                <ResponsiveContainer width="100%" height={320}>
                  <BarChart data={worstProducts} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis type="number" hide />
                    <YAxis 
                      dataKey="productName" 
                      type="category" 
                      width={130} 
                      tick={{ fontSize: 12 }}
                      tickFormatter={(value) => value.length > 20 ? `${value.substring(0, 20)}...` : value}
                    />
                    <Tooltip 
                      formatter={(value) => [`${Number(value).toLocaleString()} cái`, 'Đã bán']}
                      labelFormatter={(label) => `Sản phẩm: ${label}`}
                    />
                    <Bar 
                      dataKey="totalSold" 
                      fill="#ff4d4f" 
                      radius={[0, 4, 4, 0]}
                      animationDuration={1500}
                    >
                      {worstProducts.map((entry, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={index === 0 ? '#cf1322' : index === 1 ? '#ff4d4f' : index === 2 ? '#ff7875' : '#ffa39e'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </Col>
            </Row>
          </Card>

          {/* TOP THEO LỢI NHUẬN - HÀNG RIÊNG */}
          <Card
            title={
              <div className="flex items-center">
                <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center mr-3">
                  <span className="text-green-600 text-xl">💎</span>
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-800">Top sản phẩm theo lợi nhuận</h2>
                  <p className="text-gray-500 text-sm">5 sản phẩm có lợi nhuận cao nhất</p>
                </div>
              </div>
            }
            className="shadow-lg hover:shadow-xl transition-shadow mb-8"
          >
            <Row gutter={16}>
              <Col span={12}>
                <Table
                  dataSource={topProductsByProfit}
                  columns={profitProductsColumns}
                  rowKey="productName"
                  pagination={false}
                  size="middle"
                  scroll={{ y: 320 }}
                />
              </Col>
              <Col span={12}>
                <ResponsiveContainer width="100%" height={320}>
                  <BarChart data={topProductsByProfit} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis 
                      type="number" 
                      tickFormatter={(value) => `${(value/1000000).toFixed(0)}M`}
                    />
                    <YAxis 
                      dataKey="productName" 
                      type="category" 
                      width={130} 
                      tick={{ fontSize: 12 }}
                      tickFormatter={(value) => value.length > 20 ? `${value.substring(0, 20)}...` : value}
                    />
                    <Tooltip 
                      formatter={(value) => [`${Number(value).toLocaleString("vi-VN")} ₫`, 'Lợi nhuận']}
                      labelFormatter={(label) => `Sản phẩm: ${label}`}
                    />
                    <Bar 
                      dataKey="totalProfit" 
                      fill="#52c41a" 
                      radius={[0, 4, 4, 0]}
                      animationDuration={1500}
                    >
                      {topProductsByProfit.map((entry, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={index === 0 ? '#389e0d' : index === 1 ? '#52c41a' : index === 2 ? '#73d13d' : '#95de64'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </Col>
            </Row>
          </Card>

          {/* User mới */}
          <Card
            title={
              <Space>
                <span className="text-purple-600">👥</span>
                <span>User mới</span>
              </Space>
            }
            className="shadow-lg hover:shadow-xl transition-shadow"
            extra={
              <Select value={userMode} onChange={setUserMode} style={{ width: 120 }}>
                <Option value="daily">Theo ngày</Option>
                <Option value="monthly">Theo tháng</Option>
                <Option value="yearly">Theo năm</Option>
              </Select>
            }
          >
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={userData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="label" stroke="#666" />
                <YAxis stroke="#666" />
                <Tooltip />
                <Line type="monotone" dataKey="count" stroke="#8884d8" strokeWidth={3} dot={{ fill: '#8884d8', strokeWidth: 2 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </Space>
      </div>
    </div>
  );
};

export default AdminDashboardPage;