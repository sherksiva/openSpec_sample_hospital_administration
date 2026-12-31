import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import type { FormEvent } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Field, Form, Input, Select, Textarea } from './FormControls'

afterEach(cleanup)

describe('form controls', () => {
  it('renders labeled native inputs and forwards control attributes', () => {
    render(
      <Field className="patient-search-field" label="Patient name">
        <Input autoComplete="name" placeholder="Full name" value="Sam Rivera" readOnly />
      </Field>,
    )

    const input = screen.getByLabelText('Patient name')
    expect(input.tagName).toBe('INPUT')
    expect(input).toHaveAttribute('autoComplete', 'name')
    expect(input).toHaveAttribute('placeholder', 'Full name')
    expect(input).toHaveValue('Sam Rivera')
    expect(input.parentElement).toHaveClass('field', 'patient-search-field')
  })

  it('renders labeled native selects and textareas', () => {
    render(
      <>
        <Field label="Doctor">
          <Select defaultValue="doctor-1">
            <option value="doctor-1">Dr. Maya Chen</option>
          </Select>
        </Field>
        <Field label="Message">
          <Textarea placeholder="Optional message" defaultValue="Please call me" />
        </Field>
      </>,
    )

    expect(screen.getByRole('combobox', { name: 'Doctor' })).toHaveValue('doctor-1')
    expect(screen.getByRole('textbox', { name: 'Message' })).toHaveValue('Please call me')
    expect(screen.getByRole('textbox', { name: 'Message' }).tagName).toBe('TEXTAREA')
  })

  it('preserves native form attributes and submission', () => {
    const onSubmit = vi.fn((event: FormEvent<HTMLFormElement>) => event.preventDefault())
    render(
      <Form aria-label="Control form" noValidate onSubmit={onSubmit}>
        <button type="submit">Save</button>
      </Form>,
    )

    const form = screen.getByRole('form', { name: 'Control form' })
    expect(form).toHaveAttribute('novalidate')
    fireEvent.submit(form)
    expect(onSubmit).toHaveBeenCalledOnce()
  })
})
