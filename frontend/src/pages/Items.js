import React, { useEffect } from 'react';
import { useData } from '../state/DataContext';
import { Link } from 'react-router-dom';
import { FixedSizeList } from 'react-window';

function Items() {
  const { items, fetchItems, total } = useData();
  const [page, setPage] = React.useState(0);
  const [isLoading, setIsLoading] = React.useState(true);
  const pageSize = 10;

  useEffect(() => {
    let active = true;

    setIsLoading(true);
    fetchItems({ offset: page * pageSize, limit: pageSize })
      .then(() => {
        if (active) setIsLoading(false);
      })
      .catch((error) => {
        console.error(error);
        if (active) setIsLoading(false);
      });

    return () => { active = false; };
  }, [page, fetchItems]);

  const maxPage = Math.ceil(total / pageSize) - 1;

  const SkeletonRow = ({ style }) => (
    <div style={{ ...style, padding: '8px 12px' }}>
      <div
        style={{
          height: '20px',
          background: 'linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)',
          backgroundSize: '200% 100%',
          animation: 'shimmer 1.5s infinite',
          borderRadius: '4px',
          width: `${Math.random() * 40 + 50}%`
        }}
      />
    </div>
  );

  const Row = ({ index, style }) => {
    const item = items[index];
    return (
      <div
        style={{
          ...style,
          padding: '8px 12px',
          borderBottom: '1px solid #e5e7eb',
          transition: 'background-color 0.2s'
        }}
        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f9fafb'}
        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
      >
        <Link
          to={'/items/' + item.id}
          style={{
            color: '#2563eb',
            textDecoration: 'none',
            fontSize: '15px',
            fontWeight: '500'
          }}
          onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
          onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
        >
          {item.name}
        </Link>
      </div>
    );
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
      <style>
        {`
          @keyframes shimmer {
            0% { background-position: -200% 0; }
            100% { background-position: 200% 0; }
          }
        `}
      </style>

      <h1 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '20px', color: '#111827' }}>
        Items
      </h1>

      {isLoading ? (
        <div
          style={{
            border: '1px solid #e5e7eb',
            borderRadius: '8px',
            overflow: 'hidden',
            backgroundColor: 'white',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
          }}
          role="status"
          aria-live="polite"
          aria-label="Loading items"
        >
          <FixedSizeList
            height={400}
            itemCount={pageSize}
            itemSize={37}
            width="100%"
          >
            {SkeletonRow}
          </FixedSizeList>
        </div>
      ) : items.length === 0 ? (
        <div
          style={{
            padding: '40px',
            textAlign: 'center',
            color: '#6b7280',
            border: '1px solid #e5e7eb',
            borderRadius: '8px',
            backgroundColor: 'white'
          }}
        >
          No items found
        </div>
      ) : (
        <div
          style={{
            border: '1px solid #e5e7eb',
            borderRadius: '8px',
            overflow: 'hidden',
            backgroundColor: 'white',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
          }}
          role="list"
          aria-label="Items list"
        >
          <FixedSizeList
            height={400}
            itemCount={items.length}
            itemSize={37}
            width="100%"
          >
            {Row}
          </FixedSizeList>
        </div>
      )}

      <nav
        style={{
          marginTop: '20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '12px'
        }}
        aria-label="Pagination"
      >
        <button
          disabled={page === 0 || isLoading}
          onClick={() => setPage(p => p - 1)}
          style={{
            padding: '8px 16px',
            borderRadius: '6px',
            border: '1px solid #d1d5db',
            backgroundColor: page === 0 || isLoading ? '#f3f4f6' : 'white',
            color: page === 0 || isLoading ? '#9ca3af' : '#374151',
            fontSize: '14px',
            fontWeight: '500',
            cursor: page === 0 || isLoading ? 'not-allowed' : 'pointer',
            transition: 'all 0.2s',
            boxShadow: page === 0 || isLoading ? 'none' : '0 1px 2px rgba(0, 0, 0, 0.05)'
          }}
          onMouseEnter={(e) => {
            if (page !== 0 && !isLoading) {
              e.currentTarget.style.backgroundColor = '#f9fafb';
              e.currentTarget.style.borderColor = '#9ca3af';
            }
          }}
          onMouseLeave={(e) => {
            if (page !== 0 && !isLoading) {
              e.currentTarget.style.backgroundColor = 'white';
              e.currentTarget.style.borderColor = '#d1d5db';
            }
          }}
          aria-label="Go to previous page"
        >
          Previous
        </button>

        <span
          style={{
            fontSize: '14px',
            color: '#6b7280',
            fontWeight: '500',
            minWidth: '120px',
            textAlign: 'center'
          }}
          aria-current="page"
        >
          Page {page + 1} of {maxPage + 1}
        </span>

        <button
          disabled={page === maxPage || isLoading}
          onClick={() => setPage(p => p + 1)}
          style={{
            padding: '8px 16px',
            borderRadius: '6px',
            border: '1px solid #d1d5db',
            backgroundColor: page === maxPage || isLoading ? '#f3f4f6' : 'white',
            color: page === maxPage || isLoading ? '#9ca3af' : '#374151',
            fontSize: '14px',
            fontWeight: '500',
            cursor: page === maxPage || isLoading ? 'not-allowed' : 'pointer',
            transition: 'all 0.2s',
            boxShadow: page === maxPage || isLoading ? 'none' : '0 1px 2px rgba(0, 0, 0, 0.05)'
          }}
          onMouseEnter={(e) => {
            if (page !== maxPage && !isLoading) {
              e.currentTarget.style.backgroundColor = '#f9fafb';
              e.currentTarget.style.borderColor = '#9ca3af';
            }
          }}
          onMouseLeave={(e) => {
            if (page !== maxPage && !isLoading) {
              e.currentTarget.style.backgroundColor = 'white';
              e.currentTarget.style.borderColor = '#d1d5db';
            }
          }}
          aria-label="Go to next page"
        >
          Next
        </button>
      </nav>

      {!isLoading && items.length > 0 && (
        <div
          style={{
            marginTop: '12px',
            textAlign: 'center',
            fontSize: '13px',
            color: '#6b7280'
          }}
        >
          Showing {page * pageSize + 1} - {Math.min((page + 1) * pageSize, total)} of {total} items
        </div>
      )}
    </div>
  );
}

export default Items;