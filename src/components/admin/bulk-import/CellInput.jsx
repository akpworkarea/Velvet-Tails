// One editable cell. Sends the change when the admin leaves the field or presses Enter, never per keystroke (guide §4).
import React, { useId, useRef, useState } from 'react';
import { Btn } from '../ui/kit';
import { inputCls } from '../ui/helpers';

const HINTS = {
  list: 'Separate with |',
  image: 'Filename from your ZIP, or an https:// link',
  money: 'Rupees, no ₹ sign',
};

/* Remount with a new `key` whenever the saved value changes, so the box always shows what the server has */
export default function CellInput({ column, value = '', onCommit, disabled, error, options = [], label, showApply = false, showRule = false }) {
  const [val, setVal] = useState(value ?? '');
  const sent = useRef(null);
  const listId = useId();
  const kind = column?.kind || 'text';
  const name = label || column?.key;

  const submit = async (next = val) => {
    if (next === (value ?? '') || next === sent.current) return;
    sent.current = next;
    const res = await onCommit(next);
    if (!res) sent.current = null; // it failed, so the same value may be tried again
  };

  const common = {
    id: `${listId}-in`,
    'aria-label': name,
    'aria-invalid': error ? 'true' : undefined,
    disabled,
    className: inputCls,
  };

  const select = (values) => (
    <select
      {...common}
      value={val}
      onChange={(e) => {
        setVal(e.target.value);
        submit(e.target.value);
      }}
    >
      <option value="">(blank)</option>
      {values.map((v) => (
        <option key={v} value={v}>{v}</option>
      ))}
    </select>
  );

  let field;
  if (kind === 'bool') field = select(['TRUE', 'FALSE']);
  else if (kind === 'enum') field = select(column.values || []);
  else {
    const isRef = /Ref$/.test(kind);
    field = (
      <>
        <input
          {...common}
          type={kind === 'int' ? 'number' : 'text'}
          inputMode={kind === 'money' || kind === 'decimal' ? 'decimal' : undefined}
          min={column?.min}
          max={kind === 'int' ? column?.max : undefined}
          maxLength={kind === 'text' || kind === 'code' ? column?.max : undefined}
          list={isRef ? listId : undefined}
          value={val}
          onChange={(e) => setVal(e.target.value)}
          onBlur={() => submit()}
          onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), submit())}
        />
        {isRef && (
          <datalist id={listId}>
            {options.map((o) => <option key={o} value={o} />)}
          </datalist>
        )}
      </>
    );
  }

  return (
    <div className="space-y-1 min-w-0">
      <div className="flex items-center gap-2">
        <div className="flex-1 min-w-0">{field}</div>
        {showApply && val !== (value ?? '') && !/^(bool|enum)$/.test(kind) && (
          <Btn size="sm" busy={disabled} onClick={() => submit()}>Apply</Btn>
        )}
      </div>
      {HINTS[kind] && <p className="text-[11.5px] text-velvet-muted">{HINTS[kind]}</p>}
      {showRule && column?.rule && <p className="text-[11.5px] text-velvet-muted">{column.rule}</p>}
      {error && <p role="alert" className="text-[12px] font-bold text-red-700">{error}</p>}
    </div>
  );
}
