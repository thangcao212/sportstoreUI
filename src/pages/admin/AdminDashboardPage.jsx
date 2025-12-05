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
    totalProfit: 0,  // 👈 NEW: Lợi nhuận tổng
    totalCost: 0,    // 👈 NEW: Tổng chi phí
    totalCanceled: 0,
    totalCompleted: 0,
  });

  // Orders: Transactions
  const [dailyData, setDailyData] = useState([]);
  const [weeklyData, setWeeklyData] = useState([]);
  const [statusRatio, setStatusRatio] = useState([]);
  const [monthlyRevenue, setMonthlyRevenue] = useState([]);
  const [topProducts, setTopProducts] = useState([]);

  // Orders: Profit (NEW)
  const [dailyProfitData, setDailyProfitData] = useState([]);
  const [weeklyProfitData, setWeeklyProfitData] = useState([]);
  const [monthlyProfitData, setMonthlyProfitData] = useState([]);
  const [yearlyProfitData, setYearlyProfitData] = useState([]);
  const [topProductsByProfit, setTopProductsByProfit] = useState([]);

  // Users
  const [userData, setUserData] = useState([]);
  const [userMode, setUserMode] = useState("daily"); // daily | monthly | yearly

  // Chọn tháng/năm
  const [selectedMonth, setSelectedMonth] = useState(dayjs().month() + 1);
  const [selectedYear, setSelectedYear] = useState(dayjs().year());

  // Load dữ liệu orders: Transactions
  const loadDailyData = (month, year) => {
    adminOrderService.getDailyTransactions(month, year).then((res) => {
      const data = res.data || res;
      const formatted = Object.entries(data).map(([day, count]) => ({
        day,
        count,
      }));
      setDailyData(formatted);
    });
  };

  const loadWeeklyData = () => {
    adminOrderService.getWeeklyTransactions().then((res) => {
      const data = res.data || res;
      const formatted = Object.entries(data).map(([day, count]) => ({
        day,
        count,
      }));
      setWeeklyData(formatted);
    });
  };

  const loadStatusRatio = () => {
    adminOrderService.getOrderStatusRatio().then((res) => {
      const data = res.data || res;
      const formatted = Object.entries(data).map(([status, value]) => ({
        name: status,
        value,
      }));
      setStatusRatio(formatted);
    });
  };

  const loadMonthlyRevenue = (year) => {
    adminOrderService.getMonthlyRevenue(year).then((res) => {
      const data = res.data || res;
      const formatted = Object.entries(data).map(([month, revenue]) => ({
        month: `Th${month}`,
        revenue,
      }));
      setMonthlyRevenue(formatted);
    });
  };

  const loadTopProducts = () => {
    adminOrderService.getTopProducts(5).then((res) => {
      const data = res.data || res;
      setTopProducts(data);
    });
  };

  // 👈 NEW: Load dữ liệu profit
  const loadDailyProfit = (month, year) => {
    adminOrderService.getDailyProfit(month, year).then((res) => {
      const data = res.data || res;
      const formatted = Object.entries(data).map(([day, profit]) => ({
        day,
        profit: Number(profit),  // Convert BigDecimal to number for chart
      }));
      setDailyProfitData(formatted);
    });
  };

  const loadWeeklyProfit = () => {
    adminOrderService.getWeeklyProfit().then((res) => {
      const data = res.data || res;
      const formatted = Object.entries(data).map(([day, profit]) => ({
        day,
        profit: Number(profit),
      }));
      setWeeklyProfitData(formatted);
    });
  };

  const loadMonthlyProfit = (year) => {
    adminOrderService.getMonthlyProfit(year).then((res) => {
      const data = res.data || res;
      const formatted = Object.entries(data).map(([month, profit]) => ({
        month: `Th${month}`,
        profit: Number(profit),
      }));
      setMonthlyProfitData(formatted);
    });
  };

  const loadYearlyProfit = (yearsBack = 5) => {
    adminOrderService.getYearlyProfit(yearsBack).then((res) => {
      const data = res.data || res;
      const formatted = Object.entries(data).map(([year, profit]) => ({
        year,
        profit: Number(profit),
      }));
      setYearlyProfitData(formatted);
    });
  };

  const loadTopProductsByProfit = () => {
    adminOrderService.getTopProductsByProfit(5).then((res) => {
      const data = res.data || res;
      setTopProductsByProfit(data);
    });
  };

  // Load dữ liệu user
  const loadUserData = (mode) => {
    if (mode === "daily") {
      adminUserService.getDailyNewUsers(selectedMonth, selectedYear).then((res) => {
        const data = res.data || res;
        const formatted = Object.entries(data).map(([day, count]) => ({
          label: day,
          count,
        }));
        setUserData(formatted);
      });
    } else if (mode === "monthly") {
      adminUserService.getMonthlyNewUsers(selectedYear).then((res) => {
        const data = res.data || res;
        const formatted = Object.entries(data).map(([month, count]) => ({
          label: `Th${month}`,
          count,
        }));
        setUserData(formatted);
      });
    } else {
      adminUserService.getYearlyNewUsers().then((res) => {
        const data = res.data || res;
        const formatted = Object.entries(data).map(([year, count]) => ({
          label: year,
          count,
        }));
        setUserData(formatted);
      });
    }
  };

  useEffect(() => {
    loadDailyData(selectedMonth, selectedYear);
    loadWeeklyData();
    loadStatusRatio();
    loadMonthlyRevenue(selectedYear);
    loadTopProducts();

    // 👈 NEW: Load profit data
    loadDailyProfit(selectedMonth, selectedYear);
    loadWeeklyProfit();
    loadMonthlyProfit(selectedYear);
    loadYearlyProfit(5);
    loadTopProductsByProfit();

    adminOrderService.getSummary().then((res) => setSummary(res.data || res));

    // loadUserData(userMode);
  }, [selectedMonth, selectedYear]);

  useEffect(() => {
    loadUserData(userMode);
  }, [userMode, selectedMonth, selectedYear]);

  return (
    <div className="p-6 admin-dashboard-page bg-gradient-to-br from-blue-50 to-indigo-100 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <Space direction="vertical" size="large" style={{ display: 'flex', width: '100%' }}>
          <h1 className="text-3xl font-bold mb-2 text-gray-800">📊 Admin Dashboard</h1>
          <p className="text-gray-600">Tổng quan hiệu suất kinh doanh theo thời gian thực</p>

          {/* KPI Cards - 2 rows for more space */}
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

          {/* Charts Row 1: Daily & Weekly */}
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
                        <Option key={i + 1} value={i + 1}>
                          Th {i + 1}
                        </Option>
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
                        <Option key={i + 1} value={i + 1}>
                          Th {i + 1}
                        </Option>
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

          {/* Charts Row 2: Weekly & Status Ratio */}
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
                 {/* Biểu đồ số đơn theo tuần */}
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
                {/* Biểu đồ lợi nhuận theo tuần */}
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

          {/* Top Products Row */}
          <Row gutter={24} className="mb-8">
            <Col xs={24} lg={12}>
              <Card
                title={
                  <Space>
                    <span className="text-blue-600">🏆</span>
                    <span>Top sản phẩm bán chạy</span>
                  </Space>
                }
                className="shadow-lg hover:shadow-xl transition-shadow"
              >
                <Row gutter={16}>
                  <Col span={12}>
                    <Table
                      dataSource={topProducts}
                      columns={[
                        { title: "Sản phẩm", dataIndex: "productName", key: "productName" },
                        { title: "Đã bán", dataIndex: "totalSold", key: "totalSold", render: (val) => val.toLocaleString() },
                      ]}
                      rowKey="productName"
                      pagination={false}
                      size="small"
                    />
                  </Col>
                  <Col span={12}>
                    <ResponsiveContainer width="100%" height={250}>
                      <BarChart data={topProducts} layout="vertical" margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis type="number" hide />
                        <YAxis dataKey="productName" type="category" width={150} />
                        <Tooltip formatter={(value) => [`${value.toLocaleString()} đơn`, 'Đã bán']} />
                        <Bar dataKey="totalSold" fill="#1890ff" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </Col>
                </Row>
              </Card>
            </Col>
            <Col xs={24} lg={12}>
              <Card
                title={
                  <Space>
                    <span className="text-green-600">💎</span>
                    <span>Top sản phẩm theo lợi nhuận</span>
                  </Space>
                }
                className="shadow-lg hover:shadow-xl transition-shadow"
              >
                <Row gutter={16}>
                  <Col span={12}>
                    <Table
                      dataSource={topProductsByProfit}
                      columns={[
                        { title: "Sản phẩm", dataIndex: "productName", key: "productName" },
                        {
                          title: "Lợi nhuận",
                          dataIndex: "totalProfit",
                          key: "totalProfit",
                          render: (val) => `${Number(val).toLocaleString("vi-VN")} ₫`,
                        },
                      ]}
                      rowKey="productName"
                      pagination={false}
                      size="small"
                    />
                  </Col>
                  <Col span={12}>
                    <ResponsiveContainer width="100%" height={250}>
                      <BarChart data={topProductsByProfit} layout="vertical" margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis type="number" hide />
                        <YAxis dataKey="productName" type="category" width={150} />
                        <Tooltip formatter={(value) => [`${value.toLocaleString("vi-VN")} ₫`, 'Lợi nhuận']} />
                        <Bar dataKey="totalProfit" fill="#52c41a" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </Col>
                </Row>
              </Card>
            </Col>
          </Row>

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