// Step 2 of the commission wizard: piece type, size, timeline, and budget range.
// Parent keeps string fields on CommissionFormData until validate and map run.
// validateCommissionStep checks this step on Continue. Full validate runs on Submit.
// mapCommissionFormToApi packs these into the create body for POST /commissions.
import { type ChangeEvent } from 'react'

import BudgetRangeSlider from '@/components/commission/BudgetRangeSlider'
import FormStepReveal from '@/components/ui/FormStepReveal'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Placeholders } from '@/lib/copy/placeholders'
import {
  commissionFieldMaxLength,
  dimUnitOptions,
  environmentOptions,
  mountingOptions,
  pieceTypeOptions,
  shapeOptions,
  timelineOptions,
  type CommissionFormData,
  type CommissionFormErrors,
} from '@/lib/validation/commission'
import { maxDimForUnit } from '@/lib/validation/dimensions'

type CommissionProjectStepProps = {
  form: CommissionFormData
  errors: CommissionFormErrors
  // Today as yyyy-mm-dd so the date input cannot pick a past day.
  minTimelineDate: string
  // Today + 5 years. Caps native date year spin beyond a 4-digit calendar year.
  maxTimelineDate: string
  onFieldChange: (key: keyof CommissionFormData, value: string) => void
  // Budget stays as two strings on the form until mapping to the API body.
  onBudgetChange: (budgetMin: string, budgetMax: string) => void
}

// Second wizard step. Purely controlled inputs, all state and clearing of dependent fields lives in the parent CommissionForm.
export default function CommissionProjectStep({
  form,
  errors,
  minTimelineDate,
  maxTimelineDate,
  onFieldChange,
  onBudgetChange,
}: CommissionProjectStepProps) {
  // Shared onChange helper. Parent may clear dependent fields when shape or timeline changes.
  const change = (key: keyof CommissionFormData) =>
    (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      onFieldChange(key, event.target.value)

  // Conditional sections open when the user picks other or shape-specific options.
  // Only one of rectangle/circle reveal panels is open at a time based on the selected shape.
  const pieceTypeOpen = form.pieceType === 'other'
  const rectangleOpen = form.shape === 'rectangle'
  const circleOpen = form.shape === 'circle'
  const timelineOpen = form.timeline === 'specific-date'
  // Table/tabletop is freestanding; mounting select is hidden and auto-filled by the parent.
  const mountingOpen = form.pieceType !== 'table'
  const dimMax = maxDimForUnit(form.dimUnit)

  return (
    <>
      {/* Piece type. Other reveals a free-text describe field. */}
      <div className="studio-form__group">
        <Select
          id="pieceType"
          name="pieceType"
          label="Type of piece"
          required
          value={form.pieceType}
          onChange={change('pieceType')}
          error={errors.pieceType}
          placeholder={Placeholders.selectType}
          options={pieceTypeOptions}
          hint="Choose the closest match."
        />

        {/* Revealed only when pieceType is other. Validated as required in that case. */}
        <FormStepReveal open={pieceTypeOpen}>
          <Input
            id="pieceTypeOther"
            name="pieceTypeOther"
            label="Describe the piece"
            required
            value={form.pieceTypeOther}
            onChange={change('pieceTypeOther')}
            error={errors.pieceTypeOther}
            maxLength={commissionFieldMaxLength.pieceTypeOther}
          />
        </FormStepReveal>
      </div>

      {/* Indoor or outdoor. Mounting hidden for table/tabletop (freestanding). */}
      <div
        className={
          mountingOpen
            ? 'studio-form__grid studio-form__grid--2'
            : 'studio-form__group'
        }
      >
        <Select
          id="environment"
          name="environment"
          label="Environment"
          required
          value={form.environment}
          onChange={change('environment')}
          error={errors.environment}
          placeholder={Placeholders.selectEnvironment}
          options={environmentOptions}
          hint="Indoor or outdoor use affects the materials."
        />
        {mountingOpen ? (
          <Select
            id="mounting"
            name="mounting"
            label="Mounting"
            required
            value={form.mounting}
            onChange={change('mounting')}
            error={errors.mounting}
            placeholder={Placeholders.selectMounting}
            options={mountingOptions}
            hint="How the piece will sit or hang."
          />
        ) : null}
      </div>

      {/* Shape drives which size inputs show. Parent clears the unused size fields. */}
      <div className="studio-form__group">
        <Select
          id="shape"
          name="shape"
          label="Shape"
          required
          value={form.shape}
          onChange={change('shape')}
          error={errors.shape}
          placeholder={Placeholders.selectShape}
          options={shapeOptions}
          hint="An approximate size is fine."
        />

        {/* Width and height for rectangles. Cleared if the user switches to circle. */}
        <FormStepReveal open={rectangleOpen}>
          <div className="studio-form__grid studio-form__grid--dims">
            <Input
              id="width"
              name="width"
              type="number"
              inputMode="decimal"
              label="Width"
              required
              value={form.width}
              onChange={change('width')}
              error={errors.width}
              placeholder={Placeholders.width}
              min={0}
              max={dimMax}
              step="any"
              maxLength={commissionFieldMaxLength.width}
            />
            <Input
              id="height"
              name="height"
              type="number"
              inputMode="decimal"
              label="Height"
              required
              value={form.height}
              onChange={change('height')}
              error={errors.height}
              placeholder={Placeholders.height}
              min={0}
              max={dimMax}
              step="any"
              maxLength={commissionFieldMaxLength.height}
            />
            {/* Shared dimUnit. Same field name as the circle unit select below. */}
            <Select
              id="dimUnit"
              name="dimUnit"
              label="Unit"
              required
              value={form.dimUnit}
              onChange={change('dimUnit')}
              options={dimUnitOptions}
            />
          </div>
        </FormStepReveal>

        {/* Diameter for circles. Cleared if the user switches to rectangle. */}
        <FormStepReveal open={circleOpen}>
          <div className="studio-form__grid studio-form__grid--dims-circle">
            <Input
              id="diameter"
              name="diameter"
              type="number"
              inputMode="decimal"
              label="Diameter"
              required
              value={form.diameter}
              onChange={change('diameter')}
              error={errors.diameter}
              placeholder={Placeholders.diameter}
              min={0}
              max={dimMax}
              step="any"
              maxLength={commissionFieldMaxLength.diameter}
            />
            <Select
              id="dimUnit-circle"
              name="dimUnit"
              label="Unit"
              required
              value={form.dimUnit}
              onChange={change('dimUnit')}
              options={dimUnitOptions}
            />
          </div>
        </FormStepReveal>
      </div>

      {/* Timeline select. Specific date reveals the needed-by input. */}
      <div className="studio-form__group">
        <Select
          id="timeline"
          name="timeline"
          label="Timeline"
          required
          value={form.timeline}
          onChange={change('timeline')}
          error={errors.timeline}
          placeholder={Placeholders.selectTimeline}
          options={timelineOptions}
          hint="When you need the finished piece."
        />

        {/* Needed-by date only when timeline is specific-date. Cleared otherwise. */}
        <FormStepReveal open={timelineOpen}>
          <Input
            id="timelineDate"
            name="timelineDate"
            type="date"
            label="Needed by"
            required
            value={form.timelineDate}
            min={minTimelineDate}
            max={maxTimelineDate}
            onChange={change('timelineDate')}
            error={errors.timelineDate}
            hint="The latest date that works for you."
          />
        </FormStepReveal>
      </div>

      {/* Dual-handle range. Strings become numbers in validate and map before create. */}
      <BudgetRangeSlider
        budgetMin={form.budgetMin}
        budgetMax={form.budgetMax}
        error={errors.budgetMin ?? errors.budgetMax}
        onChange={onBudgetChange}
      />
    </>
  )
}
