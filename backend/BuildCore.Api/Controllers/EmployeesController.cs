using BuildCore.Api.Data;
using BuildCore.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BuildCore.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class EmployeesController : ControllerBase
{
    private readonly AppDbContext _context;
    public EmployeesController(AppDbContext context) { _context = context; }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<Employee>>> GetAll() => await _context.Employees.ToListAsync();

    [HttpGet("{id}")] public async Task<ActionResult<Employee>> GetById(int id)
    {
        var item = await _context.Employees.FindAsync(id);
        return item == null ? NotFound() : Ok(item);
    }

    [HttpPost]
    public async Task<ActionResult<Employee>> Create(Employee item)
    {
        _context.Employees.Add(item);
        await _context.SaveChangesAsync();
        return CreatedAtAction(nameof(GetById), new { id = item.Id }, item);
    }

    [HttpPut("{id}")] public async Task<IActionResult> Update(int id, Employee item)
    {
        if (id != item.Id) return BadRequest();
        _context.Entry(item).State = EntityState.Modified;
        await _context.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id}")] public async Task<IActionResult> Delete(int id)
    {
        var item = await _context.Employees.FindAsync(id);
        if (item == null) return NotFound();
        _context.Employees.Remove(item);
        await _context.SaveChangesAsync();
        return NoContent();
    }
}
