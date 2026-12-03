import React, { useState } from 'react';
import {Tag, Avatar, Tooltip, Input, Button, Popconfirm} from 'antd';
import { Home, UserCircle, ShieldCheck, UserCog, Copy, BookOpen, PhoneForwarded, LogIn } from 'lucide-react';
import { SearchOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { PageHeader, DataTable } from '@/components/common';
import { useTable, useTableFilters, useExchangeToken } from '@/hooks';
import { userService } from '@/services';
import { UserListItem, getIdentityStatusName, getIdentityStatusColor, IdentityStatusType, RoleType, getRoleTypeName } from '@/types/user.types';
import { UserIdentityModal } from './UserIdentityModal';
import { RoleManagementModal } from './RoleManagementModal';
import { UserPurchasedCoursesModal } from './UserPurchasedCoursesModal';
import { SwapPhoneNumberModal } from './SwapPhoneNumberModal';
import { formatDate } from "@/utils";

/**
 * UsersPage Component - Display all users in a table
 */
export const UsersPage: React.FC = () => {
  const [identityModalOpen, setIdentityModalOpen] = useState(false);
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [coursesModalOpen, setCoursesModalOpen] = useState(false);
  const [swapPhoneModalOpen, setSwapPhoneModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserListItem | null>(null);
  const [selectedUserForRole, setSelectedUserForRole] = useState<{ id: string; name: string; roles?: string[] } | null>(null);
  const [selectedUserForCourses, setSelectedUserForCourses] = useState<{ id: string; name: string } | null>(null);
  const [selectedUserForSwapPhone, setSelectedUserForSwapPhone] = useState<{ id: string; name: string; phoneNumber: string } | null>(null);

  // Initialize exchange token hook
  const { exchangeToken, isExchanging, loginAsUser, isLoggingInAsUser } = useExchangeToken();

  // Initialize filters
  const {
    filters,
    clearFilters,
    handleTableChange,
  } = useTableFilters();

  const {
    data: users,
    totalCount,
    isLoading,
    pagination,
  } = useTable<UserListItem>({
    queryKey: 'users',
    fetchFn: (params) => userService.getAll({
      ...params,
      IncludeProfile: true,
      IncludeIdentity: true,
      IncludeCreditCards: true,
    }),
    initialPageSize: 10,
    initialPageIndex: 1,
    filters,
  });

  const handleOpenIdentityModal = (user: UserListItem) => {
    setSelectedUser(user);
    setIdentityModalOpen(true);
  };

  const handleCloseIdentityModal = () => {
    setIdentityModalOpen(false);
    setSelectedUser(null);
  };

  const handleOpenRoleModal = (user: UserListItem) => {
    setSelectedUserForRole({ id: user.id, name: user.fullNameFa || 'بدون نام', roles: user.roles });
    setRoleModalOpen(true);
  };

  const handleCloseRoleModal = () => {
    setRoleModalOpen(false);
    setSelectedUserForRole(null);
  };

  const handleOpenCoursesModal = (user: UserListItem) => {
    setSelectedUserForCourses({ id: user.id, name: user.fullNameFa || 'بدون نام' });
    setCoursesModalOpen(true);
  };

  const handleCloseCoursesModal = () => {
    setCoursesModalOpen(false);
    setSelectedUserForCourses(null);
  };

  const handleOpenSwapPhoneModal = (user: UserListItem) => {
    setSelectedUserForSwapPhone({ id: user.id, name: user.fullNameFa || 'بدون نام', phoneNumber: user.phoneNumber });
    setSwapPhoneModalOpen(true);
  };

  const handleCloseSwapPhoneModal = () => {
    setSwapPhoneModalOpen(false);
    setSelectedUserForSwapPhone(null);
  };

  const columns: ColumnsType<UserListItem> = [
    {
      title: 'نام کاربر',
      dataIndex: 'fullNameFa',
      key: 'fullName',
      width: 200,
      // Text search filter
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }) => (
        <div style={{ padding: 8 }}>
          <Input
            placeholder="جستجوی نام"
            value={selectedKeys[0]}
            onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])}
            onPressEnter={() => confirm()}
            style={{ marginBottom: 8, display: 'block' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button type="primary" onClick={() => confirm()} icon={<SearchOutlined />} size="small" style={{ width: 90 }}>
              جستجو
            </Button>
            <Button onClick={() => clearFilters && clearFilters()} size="small" style={{ width: 90 }}>
              پاک کردن
            </Button>
          </div>
        </div>
      ),
      filterIcon: (filtered) => <SearchOutlined style={{ color: filtered ? '#4B26AD' : undefined }} />,
      filteredValue: filters.FullNameFa ? [filters.FullNameFa as string] : null,
      render: (_: any, record: UserListItem) => (
        <div className="flex items-center gap-2">
          {record.imageUrl ? (
            <Avatar size={32} src={record.imageUrl} />
          ) : (
            <Avatar size={32} icon={<UserCircle />} style={{ backgroundColor: '#4B26AD' }} />
          )}
          <span className="font-medium">{record.fullNameFa || 'بدون نام'}</span>
        </div>
      ),
    },
    {
      title: 'شماره تلفن',
      dataIndex: 'phoneNumber',
      key: 'phone',
      width: 150,
      // Text search filter
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }) => (
        <div style={{ padding: 8 }}>
          <Input
            placeholder="جستجوی شماره"
            value={selectedKeys[0]}
            onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])}
            onPressEnter={() => confirm()}
            style={{ marginBottom: 8, display: 'block' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button type="primary" onClick={() => confirm()} icon={<SearchOutlined />} size="small" style={{ width: 90 }}>
              جستجو
            </Button>
            <Button onClick={() => clearFilters && clearFilters()} size="small" style={{ width: 90 }}>
              پاک کردن
            </Button>
          </div>
        </div>
      ),
      filterIcon: (filtered) => <SearchOutlined style={{ color: filtered ? '#4B26AD' : undefined }} />,
      filteredValue: filters.PhoneNumber ? [filters.PhoneNumber as string] : null,
      render: (phoneNumber: string) => (
        <span className="text-sm text-gray-700">{phoneNumber}</span>
      ),
    },
    {
      title: 'نقش‌ها',
      dataIndex: 'roles',
      key: 'roles',
      // Select filter with radio buttons (single selection)
      filters: [
        { text: getRoleTypeName(RoleType.SuperAdmin), value: RoleType.SuperAdmin },
        { text: getRoleTypeName(RoleType.Instructor), value: RoleType.Instructor },
        { text: getRoleTypeName(RoleType.Student), value: RoleType.Student },
        { text: getRoleTypeName(RoleType.Operator), value: RoleType.Operator },
        { text: getRoleTypeName(RoleType.OperatorAdmin), value: RoleType.OperatorAdmin },
      ],
      filterMultiple: false, // Radio buttons (single selection)
      filteredValue: filters.Role !== null && filters.Role !== undefined ? [filters.Role as number] : null,
      render: (roles: string[]) =>{
        if (roles?.length === 5) return <Tag>تمام نقش‌ها</Tag>
        return <div className="flex flex-wrap gap-2">
          {roles && roles.length > 0 ? (
            roles.map((role) => (
              <Tag key={role} color="blue">
                {role}
              </Tag>
            ))
          ) : (
            <Tag>بدون نقش</Tag>
          )}
        </div>
      },
    },
    {
      title: 'وضعیت',
      dataIndex: 'isActive',
      key: 'isActive',
      align: 'center',
      render: (isActive: boolean) => (
        <Tag color={isActive ? 'green' : 'red'}>
          {isActive ? 'فعال' : 'غیرفعال'}
        </Tag>
      ),
    },
    {
      title: 'وضعیت هویت',
      dataIndex: 'identity',
      key: 'identity',
      align: 'center',
      // Select filter with radio buttons (single selection)
      filters: [
        { text: getIdentityStatusName(IdentityStatusType.None), value: IdentityStatusType.None },
        { text: getIdentityStatusName(IdentityStatusType.Requested), value: IdentityStatusType.Requested },
        { text: getIdentityStatusName(IdentityStatusType.Pending), value: IdentityStatusType.Pending },
        { text: getIdentityStatusName(IdentityStatusType.Verified), value: IdentityStatusType.Verified },
        { text: getIdentityStatusName(IdentityStatusType.Rejected), value: IdentityStatusType.Rejected },
        { text: getIdentityStatusName(IdentityStatusType.Revoked), value: IdentityStatusType.Revoked },
      ],
      filterMultiple: false, // Radio buttons (single selection)
      filteredValue: filters.IdentityStatus !== null && filters.IdentityStatus !== undefined ? [filters.IdentityStatus as number] : null,
      render: (identity: any) => {
        const statusType = identity?.statusType ?? IdentityStatusType.None;
        return (
          <Tag color={getIdentityStatusColor(statusType)}>
            {getIdentityStatusName(statusType)}
          </Tag>
        );
      },
    },
    {
      title: 'تاریخ ثبت نام',
      dataIndex: 'createdTime',
      key: 'createdTime',
      render: (createdTime: string) => (
        <span className="text-sm">{formatDate(createdTime)}</span>
      ),
    },
    {
      title: 'عملیات',
      key: 'actions',
      align: 'center',
      width: 230,
      render: (_: any, record: UserListItem) => (
        <div className="flex items-center justify-center gap-3">
          <Tooltip title="احراز هویت">
            <button
              onClick={() => handleOpenIdentityModal(record)}
              className="hover:text-blue-600 transition-colors"
            >
              <ShieldCheck size={20} />
            </button>
          </Tooltip>
          <Tooltip title="مدیریت نقش‌ها">
            <button
              onClick={() => handleOpenRoleModal(record)}
              className="hover:text-purple-600 transition-colors"
            >
              <UserCog size={20} />
            </button>
          </Tooltip>
          <Tooltip title="مشاهده دوره‌های کاربر">
            <button
              onClick={() => handleOpenCoursesModal(record)}
              className="hover:text-orange-600 transition-colors"
            >
              <BookOpen size={20} />
            </button>
          </Tooltip>
          <Tooltip title="تغییر شماره تلفن">
            <button
              onClick={() => handleOpenSwapPhoneModal(record)}
              className="hover:text-cyan-600 transition-colors"
            >
              <PhoneForwarded size={20} />
            </button>
          </Tooltip>
          <Tooltip title="کپی توکن">
            <button
              onClick={() => exchangeToken(record.id)}
              disabled={isExchanging}
              className="hover:text-green-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Copy size={20} />
            </button>
          </Tooltip>
          <Popconfirm
            title="ورود به جای کاربر"
            description="توکن این کاربر جایگزین توکن شما می‌شود و صفحه رفرش خواهد شد. ادامه می‌دهید؟"
            okText="بله"
            cancelText="خیر"
            onConfirm={() => loginAsUser(record.id)}
          >
            <Tooltip title="ورود به جای کاربر">
              <button
                disabled={isLoggingInAsUser}
                className="hover:text-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <LogIn size={20} />
              </button>
            </Tooltip>
          </Popconfirm>
        </div>
      ),
    },
  ];

  return (
    <div className="min-h-[60vh]">
      <PageHeader
        title="لیست کاربران"
        description="مشاهده تمام کاربران سیستم"
        breadcrumbItems={[
          {
            title: (
              <span className="flex items-center gap-2">
                <Home size={16} />
                خانه
              </span>
            ),
          },
          {
            title: 'لیست کاربران',
          },
        ]}
      />

      <DataTable<UserListItem>
        columns={columns}
        dataSource={users}
        rowKey="id"
        loading={isLoading}
        totalCount={totalCount}
        pagination={pagination}
        emptyText="هیچ کاربری یافت نشد"
        itemName="کاربر"
        tableProps={{
          onChange: handleTableChange({
            fullName: 'FullNameFa',
            phone: 'PhoneNumber',
            roles: 'Role',
            identity: 'IdentityStatus',
          }),
        }}
      />

      {selectedUser && (
        <UserIdentityModal
          open={identityModalOpen}
          onClose={handleCloseIdentityModal}
          user={selectedUser}
        />
      )}

      {selectedUserForRole && (
        <RoleManagementModal
          open={roleModalOpen}
          onClose={handleCloseRoleModal}
          userId={selectedUserForRole.id}
          userName={selectedUserForRole.name}
          currentRoles={selectedUserForRole.roles || []}
        />
      )}

      {selectedUserForCourses && (
        <UserPurchasedCoursesModal
          open={coursesModalOpen}
          onClose={handleCloseCoursesModal}
          userId={selectedUserForCourses.id}
          userName={selectedUserForCourses.name}
        />
      )}

      {selectedUserForSwapPhone && (
        <SwapPhoneNumberModal
          open={swapPhoneModalOpen}
          onClose={handleCloseSwapPhoneModal}
          userId={selectedUserForSwapPhone.id}
          userName={selectedUserForSwapPhone.name}
          currentPhoneNumber={selectedUserForSwapPhone.phoneNumber}
        />
      )}

    </div>
  );
};
