import { packages as packageSeed } from '../..//data/packages';

const STORAGE_KEYS = {
  packages: 'anandplus-admin-packages',
  users: 'anandplus-admin-users',
  requests: 'anandplus-admin-credential-requests',
};

const wait = (milliseconds = 180) =>
  new Promise((resolve) => window.setTimeout(resolve, milliseconds));

function readStorage(key, fallback) {
  try {
    const savedValue = window.localStorage.getItem(key);
    return savedValue ? JSON.parse(savedValue) : fallback;
  } catch {
    return fallback;
  }
}

function saveStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Keep the in-memory demo usable if storage is unavailable.
  }
}

const initialUsers = [
  {
    id: 1024,
    name: 'Sanket Kumar',
    email: 'sanket@gmail.com',
    phone: '9876543210',
    status: 'ACTIVE',
    joinedAt: '12 Aug 2026',
  },
  {
    id: 1025,
    name: 'Rahul Sharma',
    email: 'rahul@gmail.com',
    phone: '9876543211',
    status: 'ACTIVE',
    joinedAt: '18 Sep 2026',
  },
  {
    id: 1026,
    name: 'Amit Patel',
    email: 'amit@gmail.com',
    phone: '9876543212',
    status: 'BLOCKED',
    joinedAt: '02 Oct 2026',
  },
];

const initialCredentialRequests = [
  {
    id: 'CR-201',
    userId: 1024,
    userName: 'Sanket Kumar',
    userEmail: 'sanket@gmail.com',
    field: 'Email address',
    currentValue: 'sanket@gmail.com',
    requestedValue: 'sanket.kumar@gmail.com',
    requestedAt: '2026-12-06T10:20:00.000Z',
    verified: true,
    status: 'PENDING',
  },
  {
    id: 'CR-202',
    userId: 1025,
    userName: 'Rahul Sharma',
    userEmail: 'rahul@gmail.com',
    field: 'Phone number',
    currentValue: '9876543211',
    requestedValue: '9876543200',
    requestedAt: '2026-12-05T14:10:00.000Z',
    verified: true,
    status: 'PENDING',
  },
  {
    id: 'CR-203',
    userId: 1026,
    userName: 'Amit Patel',
    userEmail: 'amit@gmail.com',
    field: 'Email address',
    currentValue: 'amit@gmail.com',
    requestedValue: 'amit.patel@gmail.com',
    requestedAt: '2026-12-04T09:30:00.000Z',
    verified: false,
    status: 'PENDING',
  },
];

const orderTotals = [
  [1024, [999, 499, 799, 400, 400, 400, 400, 400, 400, 400, 400, 502]],
  [1025, [799, 499, 400, 400, 400, 400, 400, 201]],
  [1026, [499, 300, 200]],
];

const initialOrders = orderTotals.flatMap(([userId, totals], userIndex) =>
  totals.map((total, orderIndex) => ({
    id: `ORD-${[101, 113, 121][userIndex] + orderIndex}`,
    userId,
    total,
    package: ['Premium', 'Starter', 'Growth'][orderIndex % 3],
    paymentStatus: 'PAID',
    date: `2026-11-${String(28 - orderIndex).padStart(2, '0')}`,
  })),
);

function getPackages() {
  return readStorage(
    STORAGE_KEYS.packages,
    packageSeed.map((item) => ({
      ...item,
      status: item.status || 'ACTIVE',
      createdAt: '2026-10-01',
      updatedAt: '2026-10-01',
    })),
  );
}

function getUsers() {
  const users = readStorage(STORAGE_KEYS.users, initialUsers);

  return users.map((user) => {
    const userOrders = initialOrders
      .filter((order) => order.userId === user.id)
      .sort((first, second) => second.date.localeCompare(first.date));
    const totalSpent = userOrders.reduce((total, order) => total + order.total, 0);

    return {
      ...user,
      orderCount: userOrders.length,
      totalSpent,
      lastPurchase: userOrders[0] ? `₹${userOrders[0].total.toLocaleString('en-IN')}` : '—',
      orders: userOrders.slice(0, 3).map((order) => ({
        id: order.id,
        package: order.package,
        amount: order.total,
        date: order.date,
      })),
    };
  });
}

function getRequests() {
  return readStorage(STORAGE_KEYS.requests, initialCredentialRequests);
}

const AdminApi = {
  async getDashboardData() {
    await wait();
    return {
      users: getUsers(),
      packages: getPackages(),
      orders: initialOrders,
      credentialRequests: getRequests(),
    };
  },

  async getUsers() {
    await wait();
    return getUsers();
  },

  async getUserById(userId) {
    await wait();
    const user = getUsers().find((item) => String(item.id) === String(userId));
    if (!user) throw new Error('User not found.');
    return user;
  },

  async updateUserStatus(userId, status) {
    await wait();
    const storedUsers = readStorage(STORAGE_KEYS.users, initialUsers);
    const updatedUsers = storedUsers.map((user) =>
      String(user.id) === String(userId) ? { ...user, status } : user,
    );
    saveStorage(STORAGE_KEYS.users, updatedUsers);
    return getUsers().find((user) => String(user.id) === String(userId));
  },

  async getPackages() {
    await wait();
    return getPackages();
  },

  async savePackage(packageData) {
    await wait();
    const packages = getPackages();
    const now = new Date().toISOString();
    const updatedPackage = {
      ...packageData,
      id: packageData.id || `package-${Date.now()}`,
      features: Array.isArray(packageData.features)
        ? packageData.features
        : String(packageData.features || '')
            .split('\n')
            .map((feature) => feature.trim())
            .filter(Boolean),
      updatedAt: now,
      createdAt: packageData.createdAt || now,
    };
    const exists = packages.some((item) => item.id === updatedPackage.id);
    const nextPackages = exists
      ? packages.map((item) =>
          item.id === updatedPackage.id ? updatedPackage : item,
        )
      : [updatedPackage, ...packages];
    saveStorage(STORAGE_KEYS.packages, nextPackages);
    return updatedPackage;
  },

  async deletePackage(packageId) {
    await wait();
    const nextPackages = getPackages().filter((item) => item.id !== packageId);
    saveStorage(STORAGE_KEYS.packages, nextPackages);
    return nextPackages;
  },

  async getCredentialRequests() {
    await wait();
    return getRequests();
  },

  async reviewCredentialRequest(requestId, decision, reason = '') {
    await wait();
    const requests = getRequests().map((request) =>
      request.id === requestId
        ? {
            ...request,
            status: decision,
            rejectionReason: decision === 'REJECTED' ? reason : '',
            reviewedAt: new Date().toISOString(),
          }
        : request,
    );
    saveStorage(STORAGE_KEYS.requests, requests);

    const reviewedRequest = requests.find((request) => request.id === requestId);
    if (decision === 'APPROVED' && reviewedRequest) {
      const storedUsers = readStorage(STORAGE_KEYS.users, initialUsers);
      const users = storedUsers.map((user) => {
        if (String(user.id) !== String(reviewedRequest.userId)) return user;
        return reviewedRequest.field === 'Email address'
          ? { ...user, email: reviewedRequest.requestedValue }
          : { ...user, phone: reviewedRequest.requestedValue };
      });
      saveStorage(STORAGE_KEYS.users, users);
    }

    return reviewedRequest;
  },
};

export default AdminApi;
