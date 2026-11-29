"use client";

import { useEffect, useMemo, useState } from "react";
import { Accordion, Badge } from "react-bootstrap";
import {
  formatCurrency,
  formatDate,
  getEffectiveStatus,
  getPaymentTypeLabel,
  getStatusLabel,
  getStatusVariant,
  groupCollectionsByMonth,
} from "@/utils/collectionUtils";

export default function CustomerCollectionsTimeline({
  collections,
  onSelect,
}) {
  const groups = useMemo(
    () => groupCollectionsByMonth(collections),
    [collections]
  );
  const [openKeys, setOpenKeys] = useState(() =>
    groups[0] ? [groups[0].key] : []
  );

  useEffect(() => {
    setOpenKeys((current) => {
      const available = new Set(groups.map((group) => group.key));
      const stillOpen = current.filter((key) => available.has(key));

      if (stillOpen.length > 0) {
        return stillOpen.length === current.length ? current : stillOpen;
      }

      if (current.length === 0) {
        return current;
      }

      return groups[0] ? [groups[0].key] : [];
    });
  }, [groups]);

  return (
    <Accordion
      alwaysOpen
      flush
      activeKey={openKeys}
      onSelect={(nextKey) =>
        setOpenKeys(Array.isArray(nextKey) ? nextKey : [])
      }
      className="customer-collections-timeline"
    >
      {groups.map((group) => (
        <Accordion.Item
          key={group.key}
          eventKey={group.key}
          className="customer-collections-timeline__month-item"
        >
          <Accordion.Header>
            <span className="customer-collections-timeline__month">
              <span>{group.label}</span>
              <span className="customer-collections-timeline__month-total">
                {formatCurrency(group.total)}
              </span>
            </span>
          </Accordion.Header>

          <Accordion.Body>
            <div className="customer-collections-timeline__items d-flex flex-column">
              {group.items.map((collection) => {
                const status = getEffectiveStatus(collection);

                return (
                  <button
                    type="button"
                    key={collection.id}
                    className="customer-collections-timeline__item text-start"
                    onClick={() => onSelect(collection)}
                  >
                    <span className="customer-collections-timeline__dot" />

                    <div className="d-flex flex-column flex-sm-row justify-content-between gap-1 gap-sm-3 w-100 min-width-0">
                      <div className="d-flex flex-column min-width-0">
                        <span className="fw-bold">
                          {formatCurrency(collection.amount)}{" "}
                          <span className="fw-normal text-muted">
                            {getPaymentTypeLabel(collection.paymentType)}
                          </span>
                        </span>

                        <span className="text-muted small">
                          {formatDate(collection.collectionDate)}
                          {collection.maturityDate &&
                            ` • Vade: ${formatDate(collection.maturityDate)}`}
                        </span>
                      </div>

                      <div className="flex-shrink-0">
                        <Badge bg={getStatusVariant(status)}>
                          {getStatusLabel(status)}
                        </Badge>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </Accordion.Body>
        </Accordion.Item>
      ))}
    </Accordion>
  );
}
