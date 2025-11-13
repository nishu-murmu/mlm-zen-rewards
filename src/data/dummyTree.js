// Minimal dummy MLM tree data for table + tree
// Each node: { id, name, parentId, level, childrenIds, metadata }

export const dummyNodes = [
  // Parent roots
  { id: 'p1', name: 'Alice Johnson', parentId: null, level: 0, childrenIds: ['p1-c1', 'p1-c2', 'p1-c3'], metadata: { sales: 52000, joinDate: '2022-03-14', status: 'active', email: 'alice@example.com', phone: '(555) 111-2222', directReferrals: 3, totalDownline: 8 } },
  { id: 'p2', name: 'Bob Smith', parentId: null, level: 0, childrenIds: ['p2-c1', 'p2-c2'], metadata: { sales: 41000, joinDate: '2021-10-08', status: 'active', email: 'bob@example.com', phone: '(555) 333-4444', directReferrals: 2, totalDownline: 5 } },

  // Alice children
  { id: 'p1-c1', name: 'Carol Lee', parentId: 'p1', level: 1, childrenIds: ['p1-c1-a', 'p1-c1-b'], metadata: { sales: 12000, joinDate: '2023-01-02', status: 'active', directReferrals: 2, totalDownline: 3 } },
  { id: 'p1-c2', name: 'David Kim', parentId: 'p1', level: 1, childrenIds: ['p1-c2-a'], metadata: { sales: 9000, joinDate: '2022-09-12', status: 'inactive', directReferrals: 1, totalDownline: 1 } },
  { id: 'p1-c3', name: 'Eva Green', parentId: 'p1', level: 1, childrenIds: [], metadata: { sales: 7000, joinDate: '2022-11-23', status: 'active', directReferrals: 0, totalDownline: 0 } },

  // Carol children
  { id: 'p1-c1-a', name: 'Frank Moore', parentId: 'p1-c1', level: 2, childrenIds: ['p1-c1-a-i'], metadata: { sales: 4000, joinDate: '2023-06-18', status: 'active', directReferrals: 1, totalDownline: 1 } },
  { id: 'p1-c1-b', name: 'Grace Hall', parentId: 'p1-c1', level: 2, childrenIds: [], metadata: { sales: 3000, joinDate: '2023-04-10', status: 'inactive', directReferrals: 0, totalDownline: 0 } },

  // Frank child
  { id: 'p1-c1-a-i', name: 'Henry Young', parentId: 'p1-c1-a', level: 3, childrenIds: [], metadata: { sales: 1500, joinDate: '2023-08-01', status: 'active', directReferrals: 0, totalDownline: 0 } },

  // David child
  { id: 'p1-c2-a', name: 'Ivy Clark', parentId: 'p1-c2', level: 2, childrenIds: [], metadata: { sales: 2200, joinDate: '2023-02-14', status: 'active', directReferrals: 0, totalDownline: 0 } },

  // Bob children
  { id: 'p2-c1', name: 'Jack White', parentId: 'p2', level: 1, childrenIds: ['p2-c1-a', 'p2-c1-b'], metadata: { sales: 10000, joinDate: '2022-04-04', status: 'active', directReferrals: 2, totalDownline: 3 } },
  { id: 'p2-c2', name: 'Karen Black', parentId: 'p2', level: 1, childrenIds: ['p2-c2-a'], metadata: { sales: 8000, joinDate: '2022-12-12', status: 'active', directReferrals: 1, totalDownline: 1 } },

  // Jack children
  { id: 'p2-c1-a', name: 'Liam Brown', parentId: 'p2-c1', level: 2, childrenIds: [], metadata: { sales: 2500, joinDate: '2023-03-20', status: 'active', directReferrals: 0, totalDownline: 0 } },
  { id: 'p2-c1-b', name: 'Mia Davis', parentId: 'p2-c1', level: 2, childrenIds: ['p2-c1-b-i'], metadata: { sales: 2600, joinDate: '2023-05-05', status: 'inactive', directReferrals: 1, totalDownline: 1 } },

  // Mia child
  { id: 'p2-c1-b-i', name: 'Noah Wilson', parentId: 'p2-c1-b', level: 3, childrenIds: [], metadata: { sales: 1200, joinDate: '2023-09-09', status: 'active', directReferrals: 0, totalDownline: 0 } },

  // Karen child
  { id: 'p2-c2-a', name: 'Olivia Thomas', parentId: 'p2-c2', level: 2, childrenIds: [], metadata: { sales: 1800, joinDate: '2023-07-07', status: 'active', directReferrals: 0, totalDownline: 0 } },
];

