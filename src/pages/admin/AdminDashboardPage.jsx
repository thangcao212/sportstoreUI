import { useEffect, useState } from "react";
import { Card, Statistic, Row, Col, Select } from "antd";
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
} from "recharts";
import adminOrderService from "../../api/admin/adminOrderService";
import dayjs from "dayjs";

const { Option } = Select;

const AdminDashboardPage = () => {
  const [summary, setSummary] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    totalCanceled: 0,
    totalCompleted: 0,
  });
  const [dailyData, setDailyData] = useState([]);
  const [weeklyData, setWeeklyData] = useState([]);

  // ✅ Thêm state chọn tháng và năm
  const [selectedMonth, setSelectedMonth] = useState(dayjs().month() + 1);
  const [selectedYear, setSelectedYear] = useState(dayjs().year());

  const loadDailyData = (month, year) => {
    adminOrderService
      .getDailyTransactions(month, year)
      .then((res) => {
        const data = res.data || res; // fallback cho BE trả data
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

  useEffect(() => {
    loadDailyData(selectedMonth, selectedYear);
    loadWeeklyData();
    adminOrderService.getSummary().then((res) => setSummary(res));
  }, [selectedMonth, selectedYear]); // ✅ load lại khi đổi tháng/năm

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

      {/* Biểu đồ theo ngày */}
      <Card
        title="📈 Số đơn theo ngày"
        className="mb-6 shadow"
        extra={
          <div className="flex gap-2">
            <Select
              value={selectedMonth}
              onChange={(val) => setSelectedMonth(val)}
              style={{ width: 100 }}
            >
              {Array.from({ length: 12 }, (_, i) => (
                <Option key={i + 1} value={i + 1}>
                  Tháng {i + 1}
                </Option>
              ))}
            </Select>
            <Select
              value={selectedYear}
              onChange={(val) => setSelectedYear(val)}
              style={{ width: 100 }}
            >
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

      {/* Biểu đồ theo tuần */}
      <Card title="📊 Số đơn theo tuần (hiện tại)" className="shadow">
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
    </div>
  );
};

export default AdminDashboardPage;
