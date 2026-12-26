"""Atomic day postings; corrections retain an audit trail."""
from __future__ import annotations

import secrets
from .finance import amount, decimal


def sync_extra(finance, day, extra):
    """Replace only the extra posting, preserving the confirmed shift snapshot."""
    active = [entry for entry in finance['entries']
              if entry['source_day'] == day and entry['origin'] == 'extra' and not entry['void']]
    desired = None
    if extra:
        aid = extra.get('account_id', '')
        if aid not in {account['id'] for account in finance['accounts'] if account['unit'] == 'h'}:
            raise ValueError('Bitte ein vorhandenes Stundenkonto für die Zusatzzeit auswählen')
        label = extra.get('label', '')
        if not isinstance(label, str) or not 1 <= len(label.strip()) <= 80:
            raise ValueError('Bitte einen Buchungsgrund für die Zusatzzeit eingeben')
        desired = (aid, amount(extra['hours']), label.strip())
    if desired and len(active) == 1:
        entry = active[0]
        if (entry['account_id'], decimal(entry['amount']), entry['label']) == (desired[0], decimal(desired[1]), desired[2]):
            return
    for entry in active:
        entry['void'] = True
    if desired:
        prefix = 'auto_' if day in finance.get('auto_posted', {}) and day not in finance['confirmations'] else 'b_'
        finance['entries'].append({'id': prefix + secrets.token_hex(9), 'date': day,
            'account_id': desired[0], 'amount': desired[1], 'label': desired[2],
            'origin': 'extra', 'source_day': day, 'void': False, 'paid_direct': False})


def confirm_day(finance, day, type_id, extra):
    """Refresh the day's complete snapshot exactly once, including extra time."""
    for entry in finance['entries']:
        if entry['source_day'] == day and entry['origin'] in ('shift', 'extra'):
            entry['void'] = True
    finance['confirmations'][day] = {'type_id': type_id}
    for rule in finance['rules']:
        if rule['type_id'] != type_id:
            continue
        finance['entries'].append({'id': 'b_' + secrets.token_hex(9), 'date': day,
            'account_id': rule['account_id'], 'amount': rule['amount'],
            'label': rule['label'] or f'Zeitbuchung {type_id}', 'origin': 'shift',
            'source_day': day, 'void': False, 'paid_direct': bool(rule.get('paid_direct', False))})
    sync_extra(finance, day, extra)
