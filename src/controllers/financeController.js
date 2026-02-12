import Finance from '../models/financeModel.js';

// ==============================
// GET ALL FINANCES
// ==============================
export const getFinances = async (req, res) => {
  try {
    const finances = await Finance
      .find({ user: req.user.id })
      .sort({ createdAt: -1 });

    return res.status(200).json(finances);
  } catch (error) {
    return res.status(500).json({ message: 'Terjadi kesalahan server' });
  }
};

// ==============================
// CREATE FINANCE (WITH CATEGORY)
// ==============================
export const createFinance = async (req, res) => {
  const { title, amount, type, category } = req.body;

  const allowedTypes = ['income', 'expense'];
  const allowedCategories = [
    'salary',
    'education',
    'health',
    'food',
    'transportation',
    'entertainment',
    'utilities',
    'others',
  ];

  if (!title || !amount || !type || !category) {
    return res.status(400).json({ message: 'Semua field harus diisi' });
  }

  if (!allowedTypes.includes(type)) {
    return res.status(400).json({ message: 'Tipe harus income atau expense' });
  }

  if (!allowedCategories.includes(category)) {
    return res.status(400).json({
      message:
        'Kategori harus salary, education, health, food, transportation, entertainment, utilities, atau others',
    });
  }

  try {
    const finance = await Finance.create({
      user: req.user.id,
      title,
      amount,
      type,
      category,
    });

    return res.status(201).json(finance);
  } catch (error) {
    return res.status(500).json({ message: 'Gagal membuat data finance' });
  }
};

// ==============================
// UPDATE FINANCE
// ==============================
export const updateFinance = async (req, res) => {
  const { id } = req.params;
  const { title, amount, type, category } = req.body;

  try {
    const finance = await Finance.findById(id);

    if (!finance) {
      return res.status(404).json({ message: 'Data tidak ditemukan' });
    }

    if (finance.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Akses ditolak' });
    }

    const updatedFinance = await Finance.findByIdAndUpdate(
      id,
      { title, amount, type, category },
      { new: true }
    );

    return res.status(200).json(updatedFinance);
  } catch (error) {
    return res.status(500).json({ message: 'Gagal mengupdate data finance' });
  }
};

// ==============================
// DELETE FINANCE
// ==============================
export const deleteFinance = async (req, res) => {
  const { id } = req.params;

  try {
    const finance = await Finance.findById(id);

    if (!finance) {
      return res.status(404).json({ message: 'Data tidak ditemukan' });
    }

    if (finance.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Akses ditolak' });
    }

    await finance.deleteOne();

    return res.status(200).json({ message: 'Data berhasil dihapus' });
  } catch (error) {
    return res.status(500).json({ message: 'Gagal menghapus data finance' });
  }
};

// ==============================
// FINANCE SUMMARY
// ==============================
export const getFinanceSummary = async (req, res) => {
  try {
    const userId = req.user.id;

    const finances = await Finance.find({ user: userId });

    const totalIncome = finances
      .filter(item => item.type === 'income')
      .reduce((acc, curr) => acc + curr.amount, 0);

    const totalExpense = finances
      .filter(item => item.type === 'expense')
      .reduce((acc, curr) => acc + curr.amount, 0);

    const balance = totalIncome - totalExpense;

    return res.status(200).json({
      totalIncome,
      totalExpense,
      balance,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Gagal mengambil summary finance' });
  }
};

// ==============================
// FILTER FINANCE (UPDATE)
// ==============================
export const filterFinance = async (req, res) => {
  try {
    const userId = req.user.id;

    const {
      type,
      month,
      year,
      keyword,
      category,
      minAmount,
      maxAmount,
      startDate,
      endDate,
    } = req.query;

    let query = { user: userId };

    // =========================
    // TYPE FILTER
    // =========================
    if (type) {
      query.type = type;
    }

    // =========================
    // DATE FILTER (YEAR & MONTH)
    // =========================
    if (year || month || startDate || endDate) {
      query.createdAt = {};

      // Filter by specific date range (prioritas tertinggi)
      if (startDate) {
        query.createdAt.$gte = new Date(startDate);
      }

      if (endDate) {
        query.createdAt.$lte = new Date(endDate);
      }

      // Filter by year
      if (year && !startDate && !endDate) {
        query.createdAt.$gte = new Date(`${year}-01-01T00:00:00.000Z`);
        query.createdAt.$lt = new Date(
          `${Number(year) + 1}-01-01T00:00:00.000Z`
        );
      }

      // Filter by month
      if (month && !startDate && !endDate) {
        const yearValue = year || new Date().getFullYear();

        const monthStart = new Date(
          `${yearValue}-${String(month).padStart(2, '0')}-01T00:00:00.000Z`
        );

        const nextMonth = Number(month) + 1;

        const monthEnd =
          nextMonth > 12
            ? new Date(`${Number(yearValue) + 1}-01-01T00:00:00.000Z`)
            : new Date(
                `${yearValue}-${String(nextMonth).padStart(2, '0')}-01T00:00:00.000Z`
              );

        query.createdAt.$gte = monthStart;
        query.createdAt.$lt = monthEnd;
      }
    }

    // =========================
    // AMOUNT FILTER
    // =========================
    if (minAmount || maxAmount) {
      query.amount = {};

      if (minAmount) query.amount.$gte = Number(minAmount);
      if (maxAmount) query.amount.$lte = Number(maxAmount);
    }

    // =========================
    // CATEGORY FILTER
    // =========================
    if (category) {
      query.category = category;
    }

    // =========================
    // KEYWORD SEARCH
    // =========================
    if (keyword) {
      query.$or = [
        { title: { $regex: keyword, $options: 'i' } },
        { category: { $regex: keyword, $options: 'i' } },
      ];
    }

    const finances = await Finance.find(query).sort({ createdAt: -1 });

    return res.status(200).json(finances);
  } catch (error) {
    return res.status(500).json({
      message: 'Gagal memfilter data finance',
    });
  }
};

// ==============================
// CATEGORY STATISTICS
// ==============================
export const getCategoryStats = async (req, res) => {
  try {
    const userId = req.user.id;

    const finances = await Finance.find({ user: userId });

    const categoryStats = finances.reduce((acc, curr) => {
      if (!acc[curr.category]) {
        acc[curr.category] = { total: 0, count: 0 };
      }
      acc[curr.category].total += curr.amount;
      acc[curr.category].count += 1;
      return acc;
    }, {});

    return res.status(200).json(categoryStats);
  } catch (error) {
    return res.status(500).json({ message: 'Gagal mendapatkan statistik kategori' });
  }
};

// ==============================
// MONTHLY STATISTICS (PER TAHUN)
// ==============================
export const getMonthlyStats = async (req, res) => {
  try {
    const userId = req.user.id;
    const { year } = req.query;

    if (!year) {
      return res
        .status(400)
        .json({ message: 'Tahun harus disertakan dalam query parameter.' });
    }

    const startOfYear = new Date(`${year}-01-01T00:00:00.000Z`);
    const endOfYear = new Date(
      `${Number(year) + 1}-01-01T00:00:00.000Z`
    );

    const finances = await Finance.find({
      user: userId,
      createdAt: { $gte: startOfYear, $lt: endOfYear },
    });

    // Buat array 12 bulan default
    const monthlyStats = Array.from({ length: 12 }, (_, i) => ({
      month: i + 1,
      totalIncome: 0,
      totalExpense: 0,
      balance: 0,
    }));

    finances.forEach((item) => {
      const monthIndex = item.createdAt.getUTCMonth();

      if (item.type === 'income') {
        monthlyStats[monthIndex].totalIncome += item.amount;
      }

      if (item.type === 'expense') {
        monthlyStats[monthIndex].totalExpense += item.amount;
      }

      monthlyStats[monthIndex].balance =
        monthlyStats[monthIndex].totalIncome -
        monthlyStats[monthIndex].totalExpense;
    });

    return res.status(200).json(monthlyStats);
  } catch (error) {
    return res.status(500).json({
      message: 'Gagal mendapatkan statistik bulanan',
    });
  }
};
// ==============================
// FINANCE REPORT BY PERIOD
// ==============================

export const getFinanceReportByPeriod = async (req, res) => {
  try {
    const userId = req.user.id;
    const { startDate, endDate } = req.query;

    // Validasi input
    if (!startDate || !endDate) {
      return res.status(400).json({
        message: 'Tanggal mulai dan akhir harus diisi',
      });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({
        message: 'Format tanggal tidak valid',
      });
    }

    if (start > end) {
      return res.status(400).json({
        message: 'Tanggal mulai harus sebelum tanggal akhir',
      });
    }

    const finances = await Finance.find({
      user: userId,
      createdAt: { $gte: start, $lte: end },
    });

    const totalIncome = finances
      .filter((item) => item.type === 'income')
      .reduce((acc, curr) => acc + curr.amount, 0);

    const totalExpense = finances
      .filter((item) => item.type === 'expense')
      .reduce((acc, curr) => acc + curr.amount, 0);

    const balance = totalIncome - totalExpense;

    return res.status(200).json({
      startDate,
      endDate,
      totalIncome,
      totalExpense,
      balance,
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Terjadi kesalahan server',
    });
  }
};
