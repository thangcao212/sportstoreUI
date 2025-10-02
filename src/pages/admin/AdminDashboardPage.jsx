import { useEffect, useState } from "react";
import { Card, Statistic, Row, Col, Select, Table } from "antd";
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
const COLORS = ["#1890ff", "#82ca9d", "#ffc658", "#ff7f50", "#8884d8"];

const AdminDashboardPage = () => {
  // KPI
  const [summary, setSummary] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    totalCanceled: 0,
    totalCompleted: 0,
  });

  // Orders
  const [dailyData, setDailyData] = useState([]);
  const [weeklyData, setWeeklyData] = useState([]);
  const [statusRatio, setStatusRatio] = useState([]);
  const [monthlyRevenue, setMonthlyRevenue] = useState([]);
  const [topProducts, setTopProducts] = useState([]);

  // Users
  const [userData, setUserData] = useState([]);
  const [userMode, setUserMode] = useState("daily"); // daily | monthly | yearly

  // Chọn tháng/năm
  const [selectedMonth, setSelectedMonth] = useState(dayjs().month() + 1);
  const [selectedYear, setSelectedYear] = useState(dayjs().year());

  // Load dữ liệu orders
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

  // // Load dữ liệu user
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
    adminOrderService.getSummary().then((res) => setSummary(res));

    // loadUserData(userMode);
  }, [selectedMonth, selectedYear, userMode]);

  useEffect(() => {
  loadUserData(userMode);
}, [userMode, selectedMonth, selectedYear]);

  return (
    <div className="p-6 admin-dashboard-page bg-gray-50 min-h-screen">
      <h1 className="text-2xl font-bold mb-6">📊 Admin Dashboard</h1>

      {/* KPI Cards */}
      <Row gutter={16} className="mb-6">
        <Col span={6}>
          <Card bordered={false} className="shadow">
            <Statistic title="Tổng đơn" value={summary.totalOrders} />
          </Card>
        </Col>
        <Col span={6}>
          <Card bordered={false} className="shadow">
            <Statistic title="Doanh thu" value={summary.totalRevenue} suffix="₫" />
          </Card>
        </Col>
        <Col span={6}>
          <Card bordered={false} className="shadow">
            <Statistic title="Đơn hủy" value={summary.totalCanceled} />
          </Card>
        </Col>
        <Col span={6}>
          <Card bordered={false} className="shadow">
            <Statistic title="Hoàn thành" value={summary.totalCompleted} />
          </Card>
        </Col>
      </Row>

      {/* Đơn theo ngày */}
      <Card
        title="📈 Số đơn theo ngày"
        className="mb-6 shadow"
        extra={
          <div className="flex gap-2">
            <Select value={selectedMonth} onChange={setSelectedMonth} style={{ width: 100 }}>
              {Array.from({ length: 12 }, (_, i) => (
                <Option key={i + 1} value={i + 1}>
                  Tháng {i + 1}
                </Option>
              ))}
            </Select>
            <Select value={selectedYear} onChange={setSelectedYear} style={{ width: 100 }}>
              {Array.from({ length: 5 }, (_, i) => {
                const year = dayjs().year() - i;
                return (
                  <Option key={year} value={year}>
                    {year}
                  </Option>
                );
              })}
            </Select>
          </div>
        }
      >
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={dailyData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="day" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="count" stroke="#1890ff" />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      {/* Đơn theo tuần */}
      <Card title="📊 Số đơn theo tuần (hiện tại)" className="mb-6 shadow">
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={weeklyData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="day" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="count" fill="#82ca9d" />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* Tỷ lệ trạng thái đơn hàng */}
      <Card title="🟢 Tỷ lệ trạng thái đơn hàng" className="mb-6 shadow">
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie data={statusRatio} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
              {statusRatio.map((_, index) => (
                <Cell key={index} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </Card>

      {/* Doanh thu theo tháng */}
      <Card title="💰 Doanh thu theo tháng" className="mb-6 shadow">
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={monthlyRevenue}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="revenue" fill="#ffc658" />
          </BarChart>
        </ResponsiveContainer>
      </Card>

     
     {/* Top sản phẩm */}
<Card title="🏆 Top sản phẩm bán chạy" className="mb-6 shadow">
  <Row gutter={16}>
    {/* Cột bảng */}
    <Col span={12}>
      <Table
        dataSource={topProducts}
        columns={[
          { title: "Sản phẩm", dataIndex: "productName", key: "productName" },
          { title: "Đã bán", dataIndex: "totalSold", key: "totalSold" },
        ]}
        rowKey="productName"
        pagination={false}
      />
    </Col>

    {/* Cột biểu đồ */}
    <Col span={12}>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart
          data={topProducts}
          layout="vertical"
          margin={{ top: 20, right: 30, left: 100, bottom: 20 }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis type="number" />
          <YAxis dataKey="productName" type="category" width={100} />
          <Tooltip />
          <Bar dataKey="totalSold" fill="#1890ff" radius={[0, 6, 6, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </Col>
  </Row>
</Card>


      {/* User mới */}
      <Card
        title="👥 User mới"
        className="shadow"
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
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="label" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="count" stroke="#8884d8" />
          </LineChart>
        </ResponsiveContainer>
      </Card>
    </div>
  );
};

export default AdminDashboardPage;
