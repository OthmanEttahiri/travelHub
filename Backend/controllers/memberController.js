const memberService = require('../services/memberService');

exports.addMember = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long'
      });
    }

    const member = await memberService.addMember({ email, password }, req.user);

    res.status(201).json({
      success: true,
      message: 'Member added successfully',
      data: member
    });
  } catch (error) {
    console.error('Add member error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Server error while adding member'
    });
  }
};

exports.getMembers = async (req, res) => {
  try {
    const members = await memberService.getMembers(req.user.id);

    res.status(200).json({
      success: true,
      data: members
    });
  } catch (error) {
    console.error('Get members error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error while fetching members'
    });
  }
};

exports.getMemberById = async (req, res) => {
  try {
    const memberId = parseInt(req.params.id);

    if (isNaN(memberId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid member ID'
      });
    }

    const member = await memberService.getMemberById(memberId, req.user.id);

    res.status(200).json({
      success: true,
      data: member
    });
  } catch (error) {
    console.error('Get member by id error:', error);
    res.status(404).json({
      success: false,
      message: error.message || 'Member not found'
    });
  }
};

exports.updateMember = async (req, res) => {
  try {
    const memberId = parseInt(req.params.id);

    if (isNaN(memberId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid member ID'
      });
    }

    const updateData = req.body;

    if (updateData.email !== undefined && updateData.email.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Email cannot be empty'
      });
    }

    if (updateData.password !== undefined && updateData.password.trim() !== '' && updateData.password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long'
      });
    }

    const updatedMember = await memberService.updateMember(
      memberId,
      updateData,
      req.user.id
    );

    res.status(200).json({
      success: true,
      message: 'Member updated successfully',
      data: updatedMember
    });
  } catch (error) {
    console.error('Update member error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Server error while updating member'
    });
  }
};


exports.deleteMember = async (req, res) => {
  try {
    const memberId = parseInt(req.params.id);

    if (isNaN(memberId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid member ID'
      });
    }

    await memberService.deleteMember(memberId, req.user.id);

    res.status(200).json({
      success: true,
      message: 'Member deleted successfully'
    });
  } catch (error) {
    console.error('Delete member error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Server error while deleting member'
    });
  }
};
