import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDebounce } from 'use-debounce';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import DataCard from '@/components/shared/DataCard';
import SearchBar from '@/components/shared/SearchBar';
import Pagination from '@/components/shared/Pagination';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  ChevronDown, 
  ChevronRight, 
  Bell, 
  MessageCircle, 
  User,
  Package,
  Users,
  Building2,
  Plus,
  Edit,
  Trash2
} from 'lucide-react';
import { usePartsList } from '@/features/parts/api';
import { useBom } from '@/features/assemblies/api';
import type { PartType, SortBy, SortOrder, Part } from '@/features/parts/types';
import { CreateCtlModal } from './parts/ctl-modals/CreateCtlModal';
import { EditCtlModal } from './parts/ctl-modals/EditCtlModal';
import { ConfirmDeleteDialog } from './parts/ctl-modals/ConfirmDeleteDialog';
import { CreateAssemblyModal } from './parts/ctl-modals/CreateAssemblyModal';
import { EditAssemblyModal } from './parts/ctl-modals/EditAssemblyModal';

// Header Component
function Header() {
  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
      {/* Left side - Company branding */}
      <div className="flex items-center space-x-3">
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
          <Building2 className="h-5 w-5 text-white" />
        </div>
        <h1 className="text-xl font-semibold text-gray-900">Astute</h1>
      </div>

      {/* Right side - User actions */}
      <div className="flex items-center space-x-4">
        <Button variant="ghost" size="sm" className="relative">
          <Bell className="h-5 w-5" />
          <span className="absolute -top-1 -right-1 h-3 w-3 bg-red-500 rounded-full"></span>
        </Button>
        <Button variant="ghost" size="sm">
          <MessageCircle className="h-5 w-5" />
        </Button>
        <div className="flex items-center space-x-2 pl-4 border-l border-gray-200">
          <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
            <User className="h-4 w-4 text-gray-600" />
          </div>
          <span className="text-sm font-medium text-gray-700">Palash Patidar</span>
        </div>
      </div>
    </header>
  );
}

// Sidebar Navigation Component
function Sidebar({ activeTab, onTabChange }: { activeTab: string; onTabChange: (tab: string) => void }) {
  const navigationItems = [
    { id: 'parts', label: 'Parts Master', icon: Package },
    { id: 'scrap', label: 'Scrap Analysis', icon: ChevronDown },
    { id: 'cutting', label: 'Cutting Patterns', icon: ChevronRight },
    { id: 'materials', label: 'Raw Material Details', icon: Building2 },
    { id: 'users', label: 'User Management', icon: Users },
  ];

  return (
    <aside className="w-64 bg-gray-50 border-r border-gray-200 min-h-screen">
      <nav className="p-4">
        <ul className="space-y-2">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            
            return (
              <li key={item.id}>
                <button
                  onClick={() => onTabChange(item.id)}
                  className={`w-full flex items-center space-x-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-100 text-blue-700 border border-blue-200'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <Icon className={`h-5 w-5 ${isActive ? 'text-blue-600' : 'text-gray-400'}`} />
                  <span>{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}

// Page Header Component
function PageHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="mb-6">
      <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
      <p className="text-sm text-gray-600 mt-1">{subtitle}</p>
    </div>
  );
}

function BomChildTable({ assemblyId }: { assemblyId: string }) {
  const { data: bomData, isLoading: bomLoading, error: bomError } = useBom(assemblyId, 1);

  if (bomLoading) {
    return (
      <tr>
        <td colSpan={5} className="px-8 py-2">
          <Skeleton className="h-4 w-full" />
        </td>
      </tr>
    );
  }

  if (bomError) {
    return (
      <tr>
        <td colSpan={5} className="px-8 py-2 text-muted-foreground text-xs">
          Failed to load BOM
        </td>
      </tr>
    );
  }

  if (!bomData || bomData.items.length === 0) {
    return (
      <tr>
        <td className="py-3 px-6"></td>
        <td colSpan={4} className="py-3 px-8 text-muted-foreground text-sm italic">
          No BOM items
        </td>
      </tr>
    );
  }

  return (
    <>
      {bomData.items.map((item, index) => (
        <tr key={`${assemblyId}-${item.child_id}-${index}`} className="bg-gradient-to-r from-blue-50/30 to-indigo-50/30 border-l-4 border-blue-200">
          <td className="py-3 px-6"></td>
          <td className="py-3 px-8 text-sm">
            <div className="flex items-center">
              <span className="text-blue-400 mr-2 font-mono">└─</span> 
              <span className="font-medium text-gray-800">{item.child_part_no}</span>
            </div>
          </td>
          <td className="py-3 px-6 text-sm text-gray-600">
            <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-blue-100 text-blue-800">
              {item.child_type} component
            </span>
          </td>
          <td className="py-3 px-6 text-sm">
            <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-gray-100 text-gray-800">
              Qty: {item.quantity}
            </span>
          </td>
          <td className="py-3 px-6"></td>
        </tr>
      ))}
    </>
  );
}

function CTLTable({
  q,
  sortBy,
  order,
  page,
  onPageChange,
  onEdit,
  onDelete,
}: {
  q: string;
  sortBy: SortBy;
  order: SortOrder;
  page: number;
  onPageChange: (page: number) => void;
  onEdit: (part: Part) => void;
  onDelete: (part: Part) => void;
}) {
  const pageSize = 10;
  const { data, isLoading, error } = usePartsList({ q, type: 'CTL', page, pageSize, sortBy, order });

  return (
    <DataCard title="CTL Parts" className="h-full flex flex-col shadow-sm border border-gray-200">
      <div className="flex-1 flex flex-col min-h-0 px-6 pt-6">
        {/* Fixed Header */}
        <div className="flex-shrink-0 bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200 rounded-t-lg" style={{ position: 'relative', zIndex: 10 }}>
          <table className="w-full text-sm table-fixed">
            <colgroup>
              <col style={{ width: '15%' }} />
              <col style={{ width: '30%' }} />
              <col style={{ width: '15%' }} />
              <col style={{ width: '15%' }} />
              <col style={{ width: '15%' }} />
              <col style={{ width: '10%' }} />
            </colgroup>
            <thead>
              <tr className="text-left">
                <th className="py-4 px-6 font-semibold text-gray-700 uppercase text-xs tracking-wider">Part No</th>
                <th className="py-4 px-6 font-semibold text-gray-700 uppercase text-xs tracking-wider">Description</th>
                <th className="py-4 px-6 font-semibold text-gray-700 uppercase text-xs tracking-wider">Section</th>
                <th className="py-4 px-6 font-semibold text-gray-700 uppercase text-xs tracking-wider">Thickness</th>
                <th className="py-4 px-6 font-semibold text-gray-700 uppercase text-xs tracking-wider">Cut Length</th>
                <th className="py-4 px-6 font-semibold text-gray-700 uppercase text-xs tracking-wider text-center">Actions</th>
              </tr>
            </thead>
          </table>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-auto bg-white" style={{ position: 'relative', zIndex: 1 }}>
          <table className="w-full text-sm table-fixed">
            <colgroup>
              <col style={{ width: '15%' }} />
              <col style={{ width: '30%' }} />
              <col style={{ width: '15%' }} />
              <col style={{ width: '15%' }} />
              <col style={{ width: '15%' }} />
              <col style={{ width: '10%' }} />
            </colgroup>
            <tbody className="divide-y divide-gray-100">
              {isLoading && (
                <tr>
                  <td colSpan={6} className="px-6 py-8">
                    <Skeleton className="h-6 w-full" />
                  </td>
                </tr>
              )}
              {error && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    <div className="flex flex-col items-center">
                      <div className="text-red-400 mb-2">⚠️</div>
                      <div>Failed to load parts. Please try again.</div>
                    </div>
                  </td>
                </tr>
              )}
              {!isLoading &&
                !error &&
                data?.items.map((p, index) => (
                  <tr key={p.id} className={`transition-colors duration-150 hover:bg-blue-50/50 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}`}>
                    <td className="py-4 px-6 font-medium text-gray-900 truncate">{p.part_no}</td>
                    <td className="py-4 px-6 text-gray-700 truncate">{p.description}</td>
                    <td className="py-4 px-6 text-gray-600 truncate">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        {p.section ?? '-'}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-gray-600 truncate font-mono text-sm">{p.thickness ?? '-'}</td>
                    <td className="py-4 px-6 text-gray-600 truncate font-mono text-sm">{p.cut_length_mm ?? '-'}</td>
                    <td className="py-4 px-6">
                      <div className="flex gap-2 justify-center">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onEdit(p)}
                          className="h-8 w-8 p-0 rounded-full hover:bg-blue-100 hover:text-blue-600 transition-colors duration-200"
                          title="Edit part"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onDelete(p)}
                          className="h-8 w-8 p-0 rounded-full hover:bg-red-100 hover:text-red-600 transition-colors duration-200"
                          title="Delete part"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              {!isLoading && !error && data && data.items.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-16 text-center text-gray-500">
                    <div className="flex flex-col items-center">
                      <div className="text-gray-300 mb-3 text-4xl">📦</div>
                      <div className="font-medium text-gray-900 mb-1">No parts found</div>
                      <div className="text-sm">Try adjusting your search criteria</div>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Enhanced Pagination */}
      <div className="flex-shrink-0 border-t border-gray-200 bg-gray-50/50 px-6 py-4 rounded-b-lg">
        <Pagination
          page={data?.page ?? 1}
          pageSize={data?.page_size ?? pageSize}
          total={data?.total ?? 0}
          onPage={onPageChange}
        />
      </div>
    </DataCard>
  );
}

function AssembliesTable({
  q,
  sortBy,
  order,
  page,
  onPageChange,
  onEdit,
  onDelete,
}: {
  q: string;
  sortBy: SortBy;
  order: SortOrder;
  page: number;
  onPageChange: (page: number) => void;
  onEdit: (part: Part) => void;
  onDelete: (part: Part) => void;
}) {
  const pageSize = 10;
  const { data, isLoading, error } = usePartsList({ q, type: 'ASSEMBLY', page, pageSize, sortBy, order });
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());

  // Collapse all rows when search/sort changes
  useEffect(() => {
    setExpandedRows(new Set());
  }, [q, sortBy, order]);

  const toggleExpand = useCallback((assemblyId: string) => {
    setExpandedRows((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(assemblyId)) {
        newSet.delete(assemblyId);
      } else {
        newSet.add(assemblyId);
      }
      return newSet;
    });
  }, []);

  return (
    <DataCard title="Assembly Parts" className="h-full flex flex-col shadow-sm border border-gray-200">
      <div className="flex-1 flex flex-col min-h-0 px-6 pt-6">
        {/* Fixed Header */}
        <div className="flex-shrink-0 bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200 rounded-t-lg" style={{ position: 'relative', zIndex: 10 }}>
          <table className="w-full text-sm table-fixed">
            <colgroup>
              <col style={{ width: '10%' }} />
              <col style={{ width: '20%' }} />
              <col style={{ width: '40%' }} />
              <col style={{ width: '15%' }} />
              <col style={{ width: '15%' }} />
            </colgroup>
            <thead>
              <tr className="text-left">
                <th className="py-4 px-6 font-semibold text-gray-700 uppercase text-xs tracking-wider text-center"></th>
                <th className="py-4 px-6 font-semibold text-gray-700 uppercase text-xs tracking-wider">Part No</th>
                <th className="py-4 px-6 font-semibold text-gray-700 uppercase text-xs tracking-wider">Description</th>
                <th className="py-4 px-6 font-semibold text-gray-700 uppercase text-xs tracking-wider">Weight</th>
                <th className="py-4 px-6 font-semibold text-gray-700 uppercase text-xs tracking-wider text-center">Actions</th>
              </tr>
            </thead>
          </table>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-auto bg-white" style={{ position: 'relative', zIndex: 1 }}>
          <table className="w-full text-sm table-fixed">
            <colgroup>
              <col style={{ width: '10%' }} />
              <col style={{ width: '20%' }} />
              <col style={{ width: '40%' }} />
              <col style={{ width: '15%' }} />
              <col style={{ width: '15%' }} />
            </colgroup>
            <tbody className="divide-y divide-gray-100">
              {isLoading && (
                <tr>
                  <td colSpan={5} className="px-6 py-8">
                    <Skeleton className="h-6 w-full" />
                  </td>
                </tr>
              )}
              {error && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                    <div className="flex flex-col items-center">
                      <div className="text-red-400 mb-2">⚠️</div>
                      <div>Failed to load assemblies. Please try again.</div>
                    </div>
                  </td>
                </tr>
              )}
              {!isLoading &&
                !error &&
                data?.items.map((assembly, index) => {
                  const isExpanded = expandedRows.has(assembly.id);
                  return (
                    <React.Fragment key={assembly.id}>
                      <tr className={`transition-colors duration-150 hover:bg-blue-50/50 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}`}>
                        <td className="py-4 px-6 text-center">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => toggleExpand(assembly.id)}
                            className="h-8 w-8 p-0 rounded-full hover:bg-gray-100 transition-colors duration-200"
                          >
                            {isExpanded ? (
                              <ChevronDown className="h-4 w-4 text-gray-600" />
                            ) : (
                              <ChevronRight className="h-4 w-4 text-gray-600" />
                            )}
                          </Button>
                        </td>
                        <td className="py-4 px-6 font-medium text-gray-900 truncate">{assembly.part_no}</td>
                        <td className="py-4 px-6 text-gray-700 truncate">{assembly.description}</td>
                        <td className="py-4 px-6 text-gray-600 truncate font-mono text-sm">
                          {assembly.part_weight ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              {assembly.part_weight} kg
                            </span>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex gap-2 justify-center">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => onEdit(assembly)}
                              className="h-8 w-8 p-0 rounded-full hover:bg-blue-100 hover:text-blue-600 transition-colors duration-200"
                              title="Edit assembly"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => onDelete(assembly)}
                              className="h-8 w-8 p-0 rounded-full hover:bg-red-100 hover:text-red-600 transition-colors duration-200"
                              title="Delete assembly"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                      {isExpanded && <BomChildTable assemblyId={assembly.id} />}
                    </React.Fragment>
                  );
                })}
              {!isLoading && !error && data?.items.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-16 text-center text-gray-500">
                    <div className="flex flex-col items-center">
                      <div className="text-gray-300 mb-3 text-4xl">🔧</div>
                      <div className="font-medium text-gray-900 mb-1">No assembly parts found</div>
                      <div className="text-sm">Try adjusting your search criteria</div>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Enhanced Pagination */}
      <div className="px-6 pb-6 pt-4 border-t border-gray-200 bg-gray-50/50 rounded-b-lg">
        <Pagination
          page={page}
          pageSize={pageSize}
          total={data?.total || 0}
          onPage={onPageChange}
        />
      </div>
    </DataCard>
  );
}

// User Management Placeholder Component
function UserManagement() {
  return (
    <div className="p-6">
      <PageHeader 
        title="User Management" 
        subtitle="Manage users, roles, and permissions"
      />
      <DataCard title="Users">
        <div className="py-8 text-center text-gray-500">
          <Users className="h-12 w-12 mx-auto mb-4 text-gray-300" />
          <p>User management functionality coming soon...</p>
        </div>
      </DataCard>
    </div>
  );
}

// Scrap Analysis Placeholder Component
function ScrapAnalysis() {
  return (
    <div className="p-6">
      <PageHeader 
        title="Scrap Analysis" 
        subtitle="Monitor and analyze material waste patterns"
      />
      <DataCard title="Scrap Analysis">
        <div className="py-8 text-center text-gray-500">
          <ChevronDown className="h-12 w-12 mx-auto mb-4 text-gray-300" />
          <p>Scrap analysis functionality coming soon...</p>
        </div>
      </DataCard>
    </div>
  );
}

// Cutting Patterns Placeholder Component
function CuttingPatterns() {
  return (
    <div className="p-6">
      <PageHeader 
        title="Cutting Patterns" 
        subtitle="Optimize cutting layouts and patterns"
      />
      <DataCard title="Cutting Patterns">
        <div className="py-8 text-center text-gray-500">
          <ChevronRight className="h-12 w-12 mx-auto mb-4 text-gray-300" />
          <p>Cutting patterns functionality coming soon...</p>
        </div>
      </DataCard>
    </div>
  );
}

// Raw Material Details Placeholder Component
function RawMaterialDetails() {
  return (
    <div className="p-6">
      <PageHeader 
        title="Raw Material Details" 
        subtitle="Track and manage raw material inventory"
      />
      <DataCard title="Raw Materials">
        <div className="py-8 text-center text-gray-500">
          <Building2 className="h-12 w-12 mx-auto mb-4 text-gray-300" />
          <p>Raw material details functionality coming soon...</p>
        </div>
      </DataCard>
    </div>
  );
}

// Main Parts Management Component
function PartsManagement() {
  const [searchParams, setSearchParams] = useSearchParams();
  
  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showCreateAssemblyModal, setShowCreateAssemblyModal] = useState(false);
  const [showEditAssemblyModal, setShowEditAssemblyModal] = useState(false);
  const [selectedPart, setSelectedPart] = useState<Part | null>(null);
  
  // Get state from URL params
  const tab = (searchParams.get('tab') as PartType) || 'CTL';
  const searchInput = searchParams.get('search') || '';
  const sortBy: SortBy = 'part_no'; // Fixed sort by part number
  const order: SortOrder = 'asc'; // Fixed ascending order
  const ctlPage = parseInt(searchParams.get('p_ctl') || '1', 10);
  const asmPage = parseInt(searchParams.get('p_asm') || '1', 10);

  // Debounce search input for better UX
  const [debouncedSearch] = useDebounce(searchInput, 400);

  // Update URL params helper
  const updateParams = useCallback((updates: Record<string, string | number>) => {
    setSearchParams((prev) => {
      const newParams = new URLSearchParams(prev);
      Object.entries(updates).forEach(([key, value]) => {
        if (value) {
          newParams.set(key, String(value));
        } else {
          newParams.delete(key);
        }
      });
      return newParams;
    });
  }, [setSearchParams]);

  // Update search with immediate UI feedback but debounced API calls
  const handleSearchChange = useCallback((value: string) => {
    updateParams({ 
      search: value,
      p_ctl: 1, // Reset both pages when search changes
      p_asm: 1
    });
  }, [updateParams]);

  // Update tab
  const handleTabChange = useCallback((newTab: string) => {
    updateParams({ tab: newTab });
  }, [updateParams]);

  // Update page for specific tab
  const handleCtlPageChange = useCallback((page: number) => {
    updateParams({ p_ctl: page });
  }, [updateParams]);

  const handleAsmPageChange = useCallback((page: number) => {
    updateParams({ p_asm: page });
  }, [updateParams]);

  // Modal handlers
  const handleCreateClick = () => {
    setShowCreateModal(true);
  };

  const handleEditClick = (part: Part) => {
    setSelectedPart(part);
    setShowEditModal(true);
  };

  const handleDeleteClick = (part: Part) => {
    setSelectedPart(part);
    setShowDeleteDialog(true);
  };

  const handleCreateAssemblyClick = () => {
    setShowCreateAssemblyModal(true);
  };

  const handleEditAssemblyClick = (part: Part) => {
    setSelectedPart(part);
    setShowEditAssemblyModal(true);
  };

  const handleDeleteAssemblyClick = (part: Part) => {
    setSelectedPart(part);
    setShowDeleteDialog(true);
  };

  const handleModalClose = () => {
    setShowCreateModal(false);
    setShowEditModal(false);
    setShowDeleteDialog(false);
    setShowCreateAssemblyModal(false);
    setShowEditAssemblyModal(false);
    setSelectedPart(null);
  };

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Fixed Header Section */}
      <div className="flex-shrink-0 p-6 pb-0">
        <PageHeader 
          title="Parts Master" 
          subtitle="Search, filter, and explore CTL & Assembly parts"
        />

        {/* Search Bar Only */}
        <div className="mb-6">
          <div className="w-full md:max-w-xs">
            <SearchBar value={searchInput} onChange={handleSearchChange} />
          </div>
        </div>
      </div>

      {/* Scrollable Content Area with Tabs */}
      <div className="flex-1 px-6 pb-6 min-h-0">
        <Tabs value={tab} onValueChange={handleTabChange} className="w-full h-full flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <TabsList className="flex-shrink-0">
              <TabsTrigger value="CTL">CTL Parts</TabsTrigger>
              <TabsTrigger value="ASSEMBLY">Assembly Parts</TabsTrigger>
            </TabsList>
            
            {/* Add Part button - show for both tabs with different handlers */}
            {tab === 'CTL' && (
              <Button onClick={handleCreateClick} className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Add Part
              </Button>
            )}
            {tab === 'ASSEMBLY' && (
              <Button onClick={handleCreateAssemblyClick} className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Add Assembly
              </Button>
            )}
          </div>

          <TabsContent value="CTL" className="mt-0 flex-1 min-h-0">
            <CTLTable 
              q={debouncedSearch} 
              sortBy={sortBy} 
              order={order}
              page={ctlPage}
              onPageChange={handleCtlPageChange}
              onEdit={handleEditClick}
              onDelete={handleDeleteClick}
            />
          </TabsContent>
          <TabsContent value="ASSEMBLY" className="mt-0 flex-1 min-h-0">
            <AssembliesTable 
              q={debouncedSearch} 
              sortBy={sortBy} 
              order={order}
              page={asmPage}
              onPageChange={handleAsmPageChange}
              onEdit={handleEditAssemblyClick}
              onDelete={handleDeleteAssemblyClick}
            />
          </TabsContent>
        </Tabs>
      </div>

      {/* Modals */}
      <CreateCtlModal 
        open={showCreateModal} 
        onOpenChange={(open) => {
          if (!open) handleModalClose();
          else setShowCreateModal(true);
        }} 
      />
      
      <EditCtlModal 
        open={showEditModal} 
        onOpenChange={(open) => {
          if (!open) handleModalClose();
          else setShowEditModal(true);
        }}
        part={selectedPart}
      />
      
      <ConfirmDeleteDialog 
        open={showDeleteDialog} 
        onOpenChange={(open) => {
          if (!open) handleModalClose();
          else setShowDeleteDialog(true);
        }}
        part={selectedPart}
      />

      <CreateAssemblyModal
        open={showCreateAssemblyModal}
        onOpenChange={(open) => {
          if (!open) handleModalClose();
          else setShowCreateAssemblyModal(true);
        }}
      />

      <EditAssemblyModal
        open={showEditAssemblyModal}
        onOpenChange={(open) => {
          if (!open) handleModalClose();
          else setShowEditAssemblyModal(true);
        }}
        part={selectedPart}
      />
    </div>
  );
}

export default function PartsDashboardStarter() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeSection = searchParams.get('section') || 'parts';

  const handleSectionChange = useCallback((section: string) => {
    setSearchParams((prev) => {
      const newParams = new URLSearchParams(prev);
      newParams.set('section', section);
      // Clear parts-specific params when switching sections
      if (section !== 'parts') {
        newParams.delete('tab');
        newParams.delete('search');
        newParams.delete('p_ctl');
        newParams.delete('p_asm');
      }
      return newParams;
    });
  }, [setSearchParams]);

  return (
    <div className="h-screen bg-gray-50 flex flex-col overflow-hidden">
      <Header />
      
      <div className="flex flex-1 min-h-0">
        <Sidebar activeTab={activeSection} onTabChange={handleSectionChange} />
        
        <main className="flex-1 bg-white overflow-hidden">
          {activeSection === 'parts' && <PartsManagement />}
          {activeSection === 'scrap' && <ScrapAnalysis />}
          {activeSection === 'cutting' && <CuttingPatterns />}
          {activeSection === 'materials' && <RawMaterialDetails />}
          {activeSection === 'users' && <UserManagement />}
        </main>
      </div>
    </div>
  );
}
