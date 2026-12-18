<template>
  <div>
    <a-space :size="8" wrap>
      <a-dropdown>
        <template #overlay>
          <a-menu @click="handleAdd">
            <a-menu-item key="circle"> 圆形围栏 </a-menu-item>
            <a-menu-item key="polygon"> 多边形围栏 </a-menu-item>
          </a-menu>
        </template>
        <a-button type="primary">
          新建围栏
          <DownOutlined />
        </a-button>
      </a-dropdown>

      <a-popconfirm title="是否确定删除选中围栏？" @confirm="handleDelete">
        <a-button danger :disabled="!selectedRowKeys.length" :loading="loading">
          删除{{ selectedRowKeys.length ? `(x${selectedRowKeys.length})` : '' }}
        </a-button>
      </a-popconfirm>

      <a-button :disabled="selectedRowKeys.length !== 1" @click="handleEdit">
        编辑
      </a-button>

      <a-button :disabled="!dataSource.length" @click="handlePreview">
        预览 {{ countOfPreview ? `(x${countOfPreview})` : '' }}
      </a-button>

      <a-button @click="handleSearch"> 刷新 </a-button>
    </a-space>

    <a-table
      bordered
      class="mt-8!"
      row-key="gfid"
      :size="isMobile ? 'small' : 'large'"
      :columns="columns"
      :data-source="dataSource"
      :row-selection="rowSelection"
      :pagination="false"
      :expanded-row-render="isMobile ? mobileExpandRender : undefined"
      :scroll="tableScroll"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, h, onActivated, onMounted, ref } from 'vue';
import { useWindowSize } from '@vueuse/core';
import { useRoute, useRouter } from 'vue-router';
import { DownOutlined } from '@ant-design/icons-vue';
import dayjs from 'dayjs';
import type { MenuProps, TableProps } from 'ant-design-vue';
import { useFenceActions, useFenceList } from '@/composables/useFence';
import type { Fence } from '@/model/fence';
import { RouteEnum } from '@/router/enum';
import { isMobile } from '@/composables/breakpoints';

defineOptions({ name: 'Manage' });

type TableColumn = NonNullable<TableProps<Fence>['columns']>[number];
type RowSelection = Exclude<
  TableProps<Fence>['rowSelection'],
  false | undefined
>;

const router = useRouter();
const route = useRoute();

const { fences: dataSource, refresh } = useFenceList();
const { loading, remove } = useFenceActions();
const selectedRows = ref<Fence[]>([]);
const selectedRowKeys = ref<number[]>([]);

const allColumns: TableColumn[] = [
  {
    title: '名称',
    dataIndex: 'name',
    width: 240,
  },
  {
    title: '描述',
    dataIndex: 'desc',
    ellipsis: true,
  },
  {
    title: '类型',
    dataIndex: 'type',
    width: 100,
    customRender: ({ text }) => (text === 'circle' ? '圆形' : '多边形'),
  },
  {
    title: '创建时间',
    dataIndex: 'createtime',
    width: 200,
    customRender: ({ text }) => dayjs(text).format('YYYY-MM-DD HH:mm:ss'),
  },
  {
    title: '更新时间',
    dataIndex: 'modifytime',
    width: 200,
    customRender: ({ text }) => dayjs(text).format('YYYY-MM-DD HH:mm:ss'),
  },
];

// 小屏仅保留名称与类型，其余信息通过展开行查看
const hiddenColumns = new Set(['desc', 'createtime', 'modifytime']);

const columns = computed<TableColumn[]>(() =>
  isMobile.value
    ? allColumns
        .filter(
          (column) =>
            !('dataIndex' in column) ||
            !hiddenColumns.has(String(column.dataIndex)),
        )
        .map((column) =>
          'dataIndex' in column && column.dataIndex === 'name'
            ? { ...column, width: 180 }
            : column,
        )
    : allColumns,
);

// 小屏通过展开行查看被隐藏的描述与时间信息
const mobileExpandRender: TableProps<Fence>['expandedRowRender'] = ({
  record,
}) =>
  h('div', { class: 'py-1 text-[13px] leading-[1.8]' }, [
    h('div', [
      h('span', { class: 'opacity-45' }, '描述：'),
      record.desc || '—',
    ]),
    h('div', [
      h('span', { class: 'opacity-45' }, '创建时间：'),
      dayjs(record.createtime).format('YYYY-MM-DD HH:mm:ss'),
    ]),
    h('div', [
      h('span', { class: 'opacity-45' }, '更新时间：'),
      dayjs(record.modifytime).format('YYYY-MM-DD HH:mm:ss'),
    ]),
  ]);

const { height: viewportHeight } = useWindowSize();
const tableScroll = computed<TableProps<Fence>['scroll']>(() => ({
  y: `${Math.max(viewportHeight.value - (isMobile.value ? 320 : 300), 200)}px`,
}));

const countOfPreview = computed(
  () => selectedRowKeys.value.length || dataSource.value.length,
);

const handleSearch = async () => {
  await refresh();
  selectedRowKeys.value = [];
  selectedRows.value = [];
};

const handleDelete = async () => {
  await remove(selectedRowKeys.value);
  await handleSearch();
};

const handleAdd: MenuProps['onClick'] = ({ key }) => {
  router.push({
    path: RouteEnum.FENCE_ADD,
    query: { type: key },
  });
};

const handleEdit = () => {
  const [row] = selectedRows.value;
  if (!row) return;

  router.push({
    path: RouteEnum.FENCE_EDIT,
    query: { gfid: row.gfid, type: row.type },
  });
};

const handlePreview = () => {
  router.push({
    path: RouteEnum.PREVIEW,
    query: {
      gfids: selectedRowKeys.value,
    },
  });
};

const handleSelectChange: RowSelection['onChange'] = (keys, rows) => {
  selectedRowKeys.value = keys.map(Number);
  selectedRows.value = rows;
};

const rowSelection = computed<RowSelection>(() => ({
  selectedRowKeys: selectedRowKeys.value,
  onChange: handleSelectChange,
}));

onMounted(handleSearch);

onActivated(async () => {
  if (route.meta.refresh) {
    await handleSearch();
    route.meta.refresh = false;
  }
});
</script>
